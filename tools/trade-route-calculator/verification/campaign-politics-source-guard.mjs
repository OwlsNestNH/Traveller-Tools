// The reviewed territory addition to state.mjs is exactly this import and
// optional-field validation call. Remove only those literals so historical
// economic source hashes still check every byte of the economic algorithms.
export function withoutCampaignPoliticsValidation(source){
 return source.replace("import {projectCampaignPolitics} from './campaign-politics.mjs';\n",'')
  .replace('export function validate(s){if(s?.campaignPolitics!=null)projectCampaignPolitics(s.campaignPolitics);','export function validate(s){');
}

// Opt-in crew payroll and reserved benefit settlement. Preserve the historical
// pins for all untouched modules and keep the complete old Accounts oracle.
export const reviewedCrewBenefitSources=Object.freeze({
 "state.mjs": "5776ad632dea2a14e7dd2c1a042808ca0ae6eb3b76715a24f62a866c5344fd2a",
 "expenses.mjs": "f218a4112201fe8dd72e528ca4acdfb13f7a251f6bd9eb06ea235025f08df35d"
});
