const fs=require('fs');
const d=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
const F=d.SRLegacyFoods;
const ids={apple:171688,banana:173944,orange:169097,guava:173044,mango:169910,papaya:169926,watermelon:167765,kiwi:168153,strawberry:167762,blueberry:171711,grapes:174683,pineapple:169124,pear:169118,pomegranate:169134,avocado:171705,jamun:168150,chikoo:167759,cranberry:171722,peach:169928,grapefruit:173033,starfruit:171715,cherry:171719,lychee:169086,dates:168191,fig:173021,plum:169949,cantaloupe:169092,raspberry:167755,jackfruit:174687,lemon:167746,blackberry:173946,passionfruit:169108,persimmon:169941,
chips:169677,marie:171867,cookies:172716,chocolate:167587,ojdrink:169044,applejuice:167771,almonds:170567,peanuts:173806,chickpeas:173756,popcorn:167959,yogurt:171284};
const cola=F.find(x=>/^Beverages, carbonated, cola, (regular|contains caffeine)/i.test(x.description)); if(cola) ids.cola=cola.fdcId;
const N={energy:'208',water:'255',protein:'203',fat:'204',satFat:'606',carbs:'205',fibre:'291',sugars:'269',calcium:'301',iron:'303',magnesium:'304',phosphorus:'305',potassium:'306',sodium:'307',zinc:'309',vitC:'401',folate:'435',vitA:'320',vitE:'323',vitK:'430',vitB6:'415',betaCarotene:'321'};
const out={};
for(const [k,id] of Object.entries(ids)){const f=F.find(x=>x.fdcId===id);
 const n={};for(const [nk,num] of Object.entries(N)){const fn=f.foodNutrients.find(z=>z.nutrient&&z.nutrient.number===num);n[nk]=fn&&fn.amount!=null?+fn.amount.toFixed(fn.amount<1?3:2):null;}
 out[k]={fdcId:id,ndb:f.ndbNumber,description:f.description,scientificName:f.scientificName||null,nutrients:n,portions:(f.foodPortions||[]).sort((a,b)=>a.sequenceNumber-b.sequenceNumber).map(p=>({label:[p.amount,p.measureUnit&&p.measureUnit.name!=='undetermined'?p.measureUnit.name:'',p.modifier].filter(Boolean).join(' '),g:p.gramWeight}))};}
fs.writeFileSync('usda_extract.json',JSON.stringify(out,null,1));
for(const [k,v] of Object.entries(out)) console.log(k,'|',v.description,'|',JSON.stringify(v.nutrients),'|',v.portions.map(p=>p.label+'='+p.g).join('; '));
