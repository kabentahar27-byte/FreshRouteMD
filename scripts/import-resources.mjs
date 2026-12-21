import pilotRows from '../data/baltimore-pilot.json' with {type:'json'};
import {applyPilot} from './pilot-import.mjs';
import {countyDisclaimer} from '../lib/county-notice.mjs';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {countyZip,humanFoodListing,clean,validCoordinates,deduplicate,validateResource} from '../lib/data-utils.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
let importedAt=new Date().toISOString();
const county='https://bcgisapps.baltimorecountymd.gov/arcgis/rest/services/FoodPantries/MapServer/0';
const snap='https://services1.arcgis.com/RLQu0rK7h4kbsBq5/arcgis/rest/services/snap_retailer_location_data/FeatureServer/0';
const countyLicense='https://opendata.baltimorecountymd.gov/pages/data-license';
const request=async(url)=>{const target=new URL(url);const post=url.length>1800;const r=await fetch(post?target.origin+target.pathname:url,{method:post?'POST':'GET',body:post?target.searchParams:undefined,signal:AbortSignal.timeout(30000),headers:{'User-Agent':'FreshRouteMD-educational-import/1.0'}});if(!r.ok)throw new Error(`HTTP ${r.status}: ${url}`);const j=await r.json();if(j.error)throw new Error(JSON.stringify(j.error));return j;};
async function queryAll(url,where,fields){const meta=await request(`${url}?f=json`);const ids=await request(`${url}/query?${new URLSearchParams({where,returnIdsOnly:'true',f:'json'})}`);if(!Array.isArray(ids.objectIds)||!ids.objectIds.length)throw new Error('Empty source; old snapshot retained');const out=[];for(let i=0;i<ids.objectIds.length;i+=500){const batch=ids.objectIds.slice(i,i+500);const result=await request(`${url}/query?${new URLSearchParams({objectIds:batch.join(','),outFields:fields,outSR:'4326',returnGeometry:'true',f:'json'})}`);if(result.exceededTransferLimit||result.features?.length!==batch.length)throw new Error('Incomplete source page; old snapshot retained');out.push(...result.features);await new Promise(r=>setTimeout(r,350));}return {features:out,meta};}
function provenance(source_name,source_url,source_record_id,resource_type,source_updated_at,source_type='government-api'){return {source_name,source_url,source_record_id:String(source_record_id),source_type,date_imported:importedAt,date_last_verified:null,verification_scope:null,source_updated_at,resource_type};}
const coord=(f)=>{const c=f.geometry?[f.geometry.y,f.geometry.x]:null;return validCoordinates(c)?c:null;};
const phone=(v)=>clean(v).match(/(?:\+?1[ .-]?)?\(?\d{3}\)?[ .-]\d{3}[ .-]\d{4}(?:\s*(?:ext\.?|x|option)\s*\d+)?/i)?.[0]||null;
const iso=(v)=>v?new Date(v).toISOString():null;
const cacheFile=path.join(root,'data/source-snapshot.json');
let countyRows,snapRows,snapMeta;
if(process.argv.includes('--offline')){({countyRows,snapRows,snapMeta,importedAt}=JSON.parse(fs.readFileSync(cacheFile,'utf8')));}else{
 ({features:countyRows}=await queryAll(county,'1=1','OBJECTID,ORGANIZATION,CONTACT_INFORMATION,HOURS_OF_OPERATION,SPECIAL_INSTRUCTIONS,ADDRESS,GLOBALID,LAST_EDITED_DATE'));
 ({features:snapRows,meta:snapMeta}=await queryAll(snap,"State='MD'",'Record_ID,Store_Name,Store_Street_Address,Additonal_Address,City,State,Zip_Code,County,Store_Type,Latitude,Longitude,Incentive_Program,Grantee_Name,ObjectId'));

}
const manual=JSON.parse(fs.readFileSync(path.join(root,'data/manual-resources.json'),'utf8')).map(r=>{const type=r.category==='Food pantry'?'Food Pantry':r.category==='Meals & other help'?'Community Meal / Soup Kitchen':'Other Food Resource';return {...r,category:type,resource_types:[type],services:type==='Other Food Resource'?['Benefits information']:[],cost:null,coordinateQuality:r.coordinates?'approximate':null,provenance:[{...provenance(r.sourceName,r.sourceUrl,r.id,type,null,'provider-or-directory'),date_last_verified:r.reviewedAt,verification_scope:'Published source reviewed; no provider contact or on-site verification.'}],conflicts:[]};});
const mappedCounty=countyRows.filter(humanFoodListing).map(f=>{const a=f.attributes;const full=clean(a.ADDRESS);const parts=full.split(',').map(x=>x.trim());return {id:`county-${a.GLOBALID||a.OBJECTID}`,name:clean(a.ORGANIZATION),category:'Food Pantry',resource_types:['Food Pantry'],services:[],description:'Listed in Baltimore County’s Food Pantries layer. Confirm the specific service before visiting.',address:parts[0]||null,city:parts.length>2?parts[1]:'',zip:countyZip(full),coordinates:coord(f),coordinateQuality:'source-provided',hours:clean(a.HOURS_OF_OPERATION)||null,eligibility:clean(a.SPECIAL_INSTRUCTIONS)||null,cost:null,phone:phone(a.CONTACT_INFORMATION),notes:'Imported from county data, not independently verified. Special instructions may include eligibility or visit requirements. County disclaimer applies; see Data Sources.',serviceMode:'in-person',provenance:[{...provenance('Baltimore County Government: Food Pantries',county,a.GLOBALID||a.OBJECTID,'Food Pantry',iso(a.LAST_EDITED_DATE)),license_url:countyLicense}],conflicts:[]};});
const storeTypes={Supermarket:'Grocery Store','Super Store':'Grocery Store','Large Grocery Store':'Grocery Store','Medium Grocery Store':'Grocery Store','Small Grocery Store':'Grocery Store'};
const mappedSnap=snapRows.map(f=>{const a=f.attributes;const type='SNAP-Authorized Retailer';return {id:`snap-${a.Record_ID??a.ObjectId}`,name:clean(a.Store_Name),category:type,resource_types:[type,...(storeTypes[a.Store_Type]?[storeTypes[a.Store_Type]]:[])],services:['SNAP accepted'],description:`USDA store classification: ${clean(a.Store_Type)||'Not supplied'}. SNAP authorization is reported in the source snapshot; confirm current acceptance. Purchases are not free food assistance.`,address:[clean(a.Store_Street_Address),clean(a.Additonal_Address)].filter(Boolean).join(', ')||null,city:clean(a.City),zip:clean(a.Zip_Code).slice(0,5),county:clean(a.County),coordinates:coord(f),coordinateQuality:'source-provided',hours:null,eligibility:null,cost:'Retail prices',phone:null,notes:'Hours, phone, prices and eligibility were not supplied by this dataset. SNAP authorization does not establish affordability, current stock, WIC acceptance or pantry services. USDA’s “Farmers and Markets” grouping is retained in the description and is not assumed to mean farmers market.',serviceMode:'in-person',provenance:[provenance('USDA FNS: SNAP Retailer Locator',snap,a.Record_ID??a.ObjectId,type,iso(snapMeta.editingInfo?.dataLastEditDate))],conflicts:[]};});
const all=[...manual,...mappedCounty,...mappedSnap].map(validateResource);
const {records,merges}=deduplicate(all);
const pilot=applyPilot(records,pilotRows);
records.forEach(validateResource);
if(new Set(records.map(r=>r.id)).size!==records.length)throw new Error('Duplicate canonical IDs');
const report={imported_at:importedAt,before_total:7,before_real:4,removed_samples:3,source_counts:{manual:manual.length,county:mappedCounty.length,usda_md:snapRows.length},excluded_county:countyRows.length-mappedCounty.length,pilot,input_count:all.length+pilot.added,unique_count:records.length,merged_count:merges.length,merges,missing_coordinates:records.filter(r=>!r.coordinates&&r.serviceMode==='in-person').length,missing_hours:records.filter(r=>!r.hours).length,missing_phone:records.filter(r=>!r.phone).length,county_disclaimer_url:countyLicense,snap_dataset_updated_at:iso(snapMeta.editingInfo?.dataLastEditDate)};
if(process.argv.includes('--check')) {
 console.log({pilot,total:records.length,importedAt});
 process.exit(0);
}
if(!process.argv.includes('--offline')) fs.writeFileSync(cacheFile,JSON.stringify({countyRows,snapRows,snapMeta,importedAt,county_disclaimer:countyDisclaimer}));
const output=path.join(root,'public/data');fs.mkdirSync(output,{recursive:true});
// Fail before replacing either public file if any source page or record is invalid.
fs.writeFileSync(path.join(output,'resources.json.tmp'),JSON.stringify({schema_version:2,imported_at:importedAt,county_disclaimer:countyDisclaimer,resources:records}));
fs.writeFileSync(path.join(output,'import-report.json.tmp'),JSON.stringify(report,null,2));
fs.renameSync(path.join(output,'resources.json.tmp'),path.join(output,'resources.json'));fs.renameSync(path.join(output,'import-report.json.tmp'),path.join(output,'import-report.json'));
console.log(JSON.stringify(report,null,2));
