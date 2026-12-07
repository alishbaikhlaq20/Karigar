import { parseVoiceEntry as p } from "./voiceParser.js";
const T = new Date(2026,11,7);
const cases = [
 ["پانچ ہزار روپے احمد سے ملے", 5000, "income"],
 ["پائپ پر دو ہزار روپے خرچ ہوئے", 2000, "expense", "Materials"],
 ["ڈیڑھ ہزار روپے پیٹرول پر لگے", 1500, "expense", "Transport"],
 ["ساڑھے تین ہزار روپے ملے", 3500, "income"],
 ["ڈھائی سو روپے رکشہ کا کرایہ خرچ", 250, "expense", "Transport"],
 ["ایک لاکھ پچاس ہزار روپے وصول ہوئے", 150000, "income"],
 ["پندرہ سو روپے مزدور کو دیہاڑی دی خرچ", 1500, "expense", "Helper Wages"],
 ["اکیس ہزار پانچ سو روپے ملے", 21500, "income"],
 ["ahmed se paanch hazar rupay mile", 5000, "income"],
 ["do pipe kharide pandrah sau rupay ke", 1500, "expense", "Materials"],
 ["received 5k from client", 5000, "income"],
 ["۵۰۰۰ روپے ملے", 5000, "income"],
 ["5,000 روپے خرچ بجلی کا بل", 5000, "expense", "Utilities"],
 ["کل تین ہزار روپے ملے", 3000, "income"],
 ["سوا سو روپے موبائل ریچارج خرچ", 125, "expense", "Mobile"],
 ["ننانوے روپے خرچ", 99, "expense"],
 ["بیس ہزار", 20000, null],
 ["کچھ نہیں", null, null],
];
let bad=0;
for (const [txt, amt, type, cat] of cases){
  const r=p(txt,T);
  const ok = r.amount===amt && r.type===type && (!cat || r.category===cat);
  if(!ok){bad++; console.log("FAIL",txt,JSON.stringify(r));}
}
console.log("dates:", p("کل تین ہزار ملے",T).date, p("پرسوں دو ہزار خرچ",T).date, p("آج دو ہزار خرچ",T).date);
console.log(bad? bad+" failed":"all "+cases.length+" ok");
