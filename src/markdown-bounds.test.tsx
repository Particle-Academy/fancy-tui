import {afterEach,it} from "node:test";
import assert from "node:assert/strict";
import React from "react";
import {Markdown,Message,MessageList} from "./content.js";
import {DocumentViewer} from "./document.js";
import {FancyTuiProvider} from "./theme.js";
import {cleanup,render,settle} from "./render-harness.js";

type Limits={markdownLimits?:{maxDepth?:number}};
const M=Markdown as React.ComponentType<React.ComponentProps<typeof Markdown>&Limits>;
const Msg=Message as React.ComponentType<React.ComponentProps<typeof Message>&Limits>;
const Messages=MessageList as React.ComponentType<React.ComponentProps<typeof MessageList>&Limits>;
const Doc=DocumentViewer as React.ComponentType<React.ComponentProps<typeof DocumentViewer>&Limits>;
const source="**outer _inner_**";
afterEach(()=>cleanup());

it("uses the app limit in Markdown, Message and MessageList",async()=>{
  const message={id:"one",role:"agent" as const,content:source};
  for(const child of [<M markdownLimits={{maxDepth:2}}>{source}</M>,<Msg message={message} markdownLimits={{maxDepth:2}}/>,<Messages messages={[message]} markdownLimits={{maxDepth:2}}/>]){
    const view=render(<FancyTuiProvider>{child}</FancyTuiProvider>);
    await settle();assert.ok(view.lastFrame()?.includes(source),view.lastFrame());view.unmount();
  }
});

it("survives streaming prefixes and then renders ordinary text normally",async()=>{
  const tree=(value:string)=><FancyTuiProvider><M markdownLimits={{maxDepth:2}}>{value}</M></FancyTuiProvider>;
  const view=render(tree(""));
  for(const length of [3,7,12,source.length]){view.rerender(tree(source.slice(0,length)));await settle();}
  assert.ok(view.lastFrame()?.includes(source),view.lastFrame());
  view.rerender(tree("ordinary"));await settle();assert.match(view.lastFrame()??"",/ordinary/);
});

it("updates a DocumentViewer when only the limit changes",async()=>{
  const tree=(maxDepth:number)=><FancyTuiProvider><Doc id="document" value={source} markdownLimits={{maxDepth}} autoFocus={false}/></FancyTuiProvider>;
  const view=render(tree(2));await settle();assert.ok(view.lastFrame()?.includes(source),view.lastFrame());
  view.rerender(tree(12));await settle();assert.ok(!view.lastFrame()?.includes(source),view.lastFrame());
  assert.match(view.lastFrame()??"",/outer inner/);
});
