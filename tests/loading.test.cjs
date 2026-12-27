// Run with node --test tests/loading.test.cjs
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const ts = require("typescript");

function setup(fetch) {
  const frames = new Map();
  const timers = new Map();
  const events = [];
  let id = 0;
  const browser = {
    location: new URL("https://portal.test/login"),
    dispatchEvent() {},
    setTimeout(fn, ms) { timers.set(++id, { fn, ms }); return id; },
    clearTimeout(key) { timers.delete(key); },
    requestAnimationFrame(fn) { frames.set(++id, fn); return id; },
    cancelAnimationFrame(key) { frames.delete(key); },
    AbortController, Event, Headers, FormData, URL, fetch, TypeError,
  };
  browser.window = browser;
  function load(file, deps = {}) {
    const src = fs.readFileSync(path.join(__dirname, "../lib", file + ".ts"), "utf8");
    const code = ts.transpileModule(src, { compilerOptions: {
      module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022,
    }}).outputText;
    const exports = {};
    vm.runInNewContext(code, { ...browser, require: (name) => deps[name], exports });
    return exports;
  }
  const busy = load("loading");
  busy.connectLoading(value => events.push(value));
  busy.navigationCommitted("/login", "");
  const {apiClient} = load("apiClient", { "@/lib/loading": busy, "@/lib/sessionRead": load("sessionRead") });
  function paint() {
    const callbacks = Array.from(frames.values());
    frames.clear();
    callbacks.forEach(cb => cb());
  }
  return { busy, events, timers, apiClient, paint, settle() {paint(); paint();} };
}

test("parallel operations, navigation and destination data share one uninterrupted overlay", () => {
  const {busy, events, paint, settle} = setup();
  const a = busy.beginLoading(), b = busy.beginLoading();
  a(); a(); settle();
  b(); paint();
  busy.navigationStarted("/pfa?tab=riwayat");
  settle();
  busy.navigationCommitted("/pfa", "tab=riwayat");
  paint();
  const data = busy.beginLoading();
  settle();
  assert.deepEqual(events, [false,true]);
  data(); settle();
  assert.deepEqual(events, [false,true,false]);
  busy.navigationStarted("/pfa?tab=riwayat#x");
  assert.equal(events.length, 3);
});

test("reset during CSRF retries only the GET, keeping login covered", async () => {
  for (const fail of [()=>{throw new TypeError("ECONNRESET");},()=>new Response("Internal Server Error",{status:500})]) {
    const calls=[];
    const {apiClient,events,settle}=setup(async (url,options)=>{
      calls.push(options.method);
      if(calls.length===1) return fail();
      return Response.json({token:"demo",ok:true});
    });
    await apiClient("/api/login",{method:"POST"});
    settle();
    assert.deepEqual(calls,["GET","GET","POST"]);
    assert.deepEqual(events,[false,true,false]);
  }
});

test("failed transaction is not submitted twice", async () => {
  let writes=0;
  const {apiClient}=setup(async (url,options)=>{
    if(options.method==="POST") {writes++; throw new TypeError("ECONNRESET");}
    return Response.json({token:"test"});
  });
  await assert.rejects(apiClient("/api/action",{method:"POST"}));
  assert.equal(writes,1);
});

test("CSRF and 419 retry stay covered through response parsing", async () => {
  let calls=0, finish;
  const {apiClient,events,settle}=setup(async () => {
    calls++;
    if (calls%2) return Response.json({ token: "test" });
    if (calls===2) return new Response(null,{status:419});
    return { ok:true, status:200, json:()=>new Promise(resolve=>{finish=resolve;}) };
  });
  const result=apiClient("/api/login",{method:"POST"});
  await new Promise(resolve=>setImmediate(resolve));
  settle();
  assert.equal(calls,4);
  assert.deepEqual(events,[false,true]);
  finish("done");
  assert.equal(await result,"done");
  settle();
  assert.deepEqual(events,[false,true,false]);
});

test("session checks and counts stay silent, errors release foreground work", async () => {
  const {apiClient,events,settle}=setup(async url=>url.pathname==="/api/no" ? new Response(null,{status:403}):Response.json({}));
  await apiClient("/api/me");
  await apiClient("/api/approvals/counts");
  assert.deepEqual(events,[false]);
  await assert.rejects(apiClient("/api/no"),{status:403});
  settle();
  assert.deepEqual(events,[false,true,false]);
});

test("abort, API timeout and interrupted navigation do not leave the screen blocked", async () => {
  const {apiClient,busy,events,timers,settle}=setup((url,{signal})=>new Promise((_,reject)=>{
    signal.addEventListener("abort",()=>reject(signal.reason));
  }));
  const controller=new AbortController();
  const first=apiClient("/api/test",{signal:controller.signal});
  controller.abort();
  await assert.rejects(first,{name:"AbortError"});
  settle();
  const slow=apiClient("/api/test");
  [...timers.values()][0].fn();
  await assert.rejects(slow,{status:408});
  settle();
  busy.navigationStarted("/dashboard");
  [...timers.values()][0].fn();
  settle();
  assert.equal(timers.size,0);
  assert.deepEqual(events,[false,true,false,true,false,true,false]);
});
