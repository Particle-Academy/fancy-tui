import {it} from "node:test";
import assert from "node:assert/strict";
import {Tokenizer} from "marked";
import {renderMarkdown} from "./render.js";

const render = renderMarkdown as (source: string, options?: {maxDepth?: number}) => string;
const plain = (s: string) => s.replace(new RegExp(String.fromCharCode(27) + "\\[[\\d;]*m", "g"), "");

it("shows excessive block nesting as plain source before the stack fails",()=>{
  for (const depth of [80,2048]) {
    const source="> ".repeat(depth)+"answer";
    assert.equal(render(source),source);
  }
});

it("lets the app set the limit for inline nesting too",()=>{
  const source="**outer _inner_**";
  assert.equal(render(source,{maxDepth:2}),source);
  assert.equal(plain(render(source,{maxDepth:12})),"outer inner");
});

it("counts table and list bodies in the rendering limit",()=>{
  for(const source of ["- **outer _inner_**", "| A |\n| - |\n| **outer _inner_** |"])
    assert.equal(render(source,{maxDepth:2}),source);
});

it("removes terminal controls from refused source and resets between calls",()=>{
  const esc=String.fromCharCode(27),source="> ".repeat(80)+"answer"+esc+"[31m";
  assert.equal(render(source),source.replace(esc,""));
  assert.equal(plain(render("**ordinary**")),"ordinary");
});

it("validates the app setting",()=>{
  for(const maxDepth of [0,-1,1.5,NaN,Infinity]) assert.throws(()=>render("ordinary",{maxDepth}),RangeError);
});

it("does not repeatedly search the remaining inline suffix for email candidates",()=>{
  const original=Tokenizer.prototype.inlineText;
  Tokenizer.prototype.inlineText=function(this: Tokenizer,value: string){
    assert.equal(this.rules.inline.text.source.includes("+@)"),false,"unindexed email-candidate lookahead");
    return original.call(this,value);
  };
  try {assert.match(plain(render("An **ordinary** answer for team@example.com.")),/ordinary/);}
  finally {Tokenizer.prototype.inlineText=original;}
});

it("keeps GFM email links and their visible destination",()=>{
  assert.equal(plain(render("team@example.com")),"team@example.com (mailto:team@example.com)");
});
