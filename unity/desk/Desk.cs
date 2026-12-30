using System;using System.IO;using System.Text;using System.Diagnostics;
static class Desk{static void Main(string[] a){
 Script.Failed=m=>Console.Error.WriteLine(m);var t=Stopwatch.StartNew();var s=new Script();
 s.Add("print",(ref Script.Call c)=>Console.WriteLine(c.Text(0)));s.Add("add",(ref Script.Call c)=>c.Return(c.Num(0)+c.Num(1)));s.Add("sum",(ref Script.Call c)=>{unsafe{var p=c.Bytes(0,out var n);double v=0;for(var i=0;i<n;i++)v+=p[i];c.Return(v);}});
 Console.WriteLine("start "+t.ElapsedMilliseconds);s.Run(File.ReadAllBytes(a[0]),"test.js");Console.WriteLine("done "+t.ElapsedMilliseconds);var f=s.Find("tick");t.Restart();for(var i=0;i<100000;i++)f.Call(i);Console.WriteLine("100k calls "+t.ElapsedMilliseconds);s.Find("tell").Tell(1,2,"Tổ Ấm 🏡",new byte[]{1,2,3});s.Tick();}}
