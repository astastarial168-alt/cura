// Built-in Indian medicine price database — instant, no API call needed
// Branded MRP vs Jan Aushadhi / generic price
// Sources: Jan Aushadhi portal, common pharmacy data

const DB = [
  // Painkillers / Fever
  { keys:['dolo','paracetamol','crocin','calpol','pacimol'],  salt:'Paracetamol 500mg',    branded:'₹30 / 15 tabs',   generic:'₹3 / 15 tabs',    save:90 },
  { keys:['dolo 650','paracetamol 650'],                      salt:'Paracetamol 650mg',    branded:'₹38 / 15 tabs',   generic:'₹5 / 15 tabs',    save:87 },
  { keys:['combiflam','ibugesic','brufen','ibuprofen'],        salt:'Ibuprofen 400mg',      branded:'₹35 / 10 tabs',   generic:'₹6 / 10 tabs',    save:83 },
  { keys:['meftal','mefenamic','ponstan'],                     salt:'Mefenamic Acid 500mg', branded:'₹45 / 10 tabs',   generic:'₹8 / 10 tabs',    save:82 },
  { keys:['voveran','diclofenac','voltaren'],                  salt:'Diclofenac 50mg',      branded:'₹40 / 10 tabs',   generic:'₹5 / 10 tabs',    save:87 },
  { keys:['nimesulide','nimhans','nimugesic'],                  salt:'Nimesulide 100mg',     branded:'₹28 / 10 tabs',   generic:'₹4 / 10 tabs',    save:86 },

  // Antibiotics
  { keys:['augmentin','amoxyclav','clavam','amoxicillin clavulanate'], salt:'Amoxicillin+Clavulanate 625mg', branded:'₹180 / 6 tabs', generic:'₹35 / 6 tabs', save:81 },
  { keys:['amoxicillin','amoxil','novamox'],                   salt:'Amoxicillin 500mg',    branded:'₹85 / 10 caps',   generic:'₹12 / 10 caps',  save:86 },
  { keys:['azithral','azithromycin','zithromax','azicip'],     salt:'Azithromycin 500mg',   branded:'₹120 / 3 tabs',   generic:'₹18 / 3 tabs',   save:85 },
  { keys:['ciplox','ciprofloxacin','cifran'],                  salt:'Ciprofloxacin 500mg',  branded:'₹75 / 10 tabs',   generic:'₹10 / 10 tabs',  save:87 },
  { keys:['taxim','cefixime','zifi','topcef'],                 salt:'Cefixime 200mg',       branded:'₹160 / 10 tabs',  generic:'₹28 / 10 tabs',  save:82 },
  { keys:['monocef','ceftriaxone','monotax'],                   salt:'Ceftriaxone 1g inj',  branded:'₹220 / vial',     generic:'₹45 / vial',     save:80 },
  { keys:['metrogyl','metronidazole','flagyl','metron'],       salt:'Metronidazole 400mg',  branded:'₹25 / 15 tabs',   generic:'₹3 / 15 tabs',   save:88 },
  { keys:['doxycycline','doxirich','doxt'],                    salt:'Doxycycline 100mg',    branded:'₹65 / 10 caps',   generic:'₹9 / 10 caps',   save:86 },
  { keys:['levofloxacin','levoflox','levaquin'],               salt:'Levofloxacin 500mg',   branded:'₹145 / 5 tabs',   generic:'₹22 / 5 tabs',   save:85 },
  { keys:['ofloxacin','oflox','zanocin'],                      salt:'Ofloxacin 200mg',      branded:'₹55 / 10 tabs',   generic:'₹8 / 10 tabs',   save:85 },

  // Antacids / GI
  { keys:['pantop','pantoprazole','pan','pantocid','nexpro'],  salt:'Pantoprazole 40mg',    branded:'₹65 / 10 tabs',   generic:'₹8 / 10 tabs',   save:88 },
  { keys:['omeprazole','omez','ocid','prilosec'],              salt:'Omeprazole 20mg',      branded:'₹45 / 10 caps',   generic:'₹5 / 10 caps',   save:89 },
  { keys:['esomeprazole','neksium','nexium','raciper'],        salt:'Esomeprazole 40mg',    branded:'₹130 / 10 tabs',  generic:'₹15 / 10 tabs',  save:88 },
  { keys:['rabeprazole','razo','rablet','razole'],             salt:'Rabeprazole 20mg',     branded:'₹95 / 10 tabs',   generic:'₹12 / 10 tabs',  save:87 },
  { keys:['domperidone','domstal','vomitrol'],                 salt:'Domperidone 10mg',     branded:'₹35 / 10 tabs',   generic:'₹4 / 10 tabs',   save:89 },
  { keys:['ondansetron','emeset','vomiz','zofran'],            salt:'Ondansetron 4mg',      branded:'₹55 / 10 tabs',   generic:'₹7 / 10 tabs',   save:87 },
  { keys:['metoclopramide','perinorm','emigo'],                salt:'Metoclopramide 10mg',  branded:'₹20 / 10 tabs',   generic:'₹2 / 10 tabs',   save:90 },

  // Antihistamines / Allergy
  { keys:['allegra','fexofenadine','fexo'],                   salt:'Fexofenadine 120mg',   branded:'₹75 / 10 tabs',   generic:'₹10 / 10 tabs',  save:87 },
  { keys:['cetzine','cetirizine','okacet','alerid'],           salt:'Cetirizine 10mg',      branded:'₹20 / 10 tabs',   generic:'₹2 / 10 tabs',   save:90 },
  { keys:['montair','montelukast','singulair'],                salt:'Montelukast 10mg',     branded:'₹145 / 10 tabs',  generic:'₹18 / 10 tabs',  save:87 },
  { keys:['atarax','hydroxyzine','atarax 25'],                 salt:'Hydroxyzine 25mg',     branded:'₹55 / 10 tabs',   generic:'₹8 / 10 tabs',   save:85 },
  { keys:['loratadine','lorfast','clarityn'],                  salt:'Loratadine 10mg',      branded:'₹35 / 10 tabs',   generic:'₹4 / 10 tabs',   save:89 },

  // BP / Heart
  { keys:['telma','telmisartan','telsartan','inderal'],        salt:'Telmisartan 40mg',     branded:'₹85 / 15 tabs',   generic:'₹12 / 15 tabs',  save:86 },
  { keys:['amlodipine','stamlo','amlokind','norvasc'],         salt:'Amlodipine 5mg',       branded:'₹50 / 15 tabs',   generic:'₹6 / 15 tabs',   save:88 },
  { keys:['atenolol','tenormin','aten'],                       salt:'Atenolol 50mg',        branded:'₹35 / 10 tabs',   generic:'₹4 / 10 tabs',   save:89 },
  { keys:['metoprolol','metpure','metolar','betaloc'],         salt:'Metoprolol 50mg',      branded:'₹55 / 10 tabs',   generic:'₹7 / 10 tabs',   save:87 },
  { keys:['ramipril','cardace','ramistar'],                    salt:'Ramipril 5mg',         branded:'₹75 / 10 tabs',   generic:'₹10 / 10 tabs',  save:87 },
  { keys:['olmesartan','olsar','olmezest'],                    salt:'Olmesartan 20mg',      branded:'₹95 / 10 tabs',   generic:'₹14 / 10 tabs',  save:85 },
  { keys:['enalapril','envas','enam'],                         salt:'Enalapril 5mg',        branded:'₹30 / 10 tabs',   generic:'₹4 / 10 tabs',   save:87 },
  { keys:['furosemide','lasix','frusemide'],                   salt:'Furosemide 40mg',      branded:'₹25 / 10 tabs',   generic:'₹3 / 10 tabs',   save:88 },

  // Diabetes
  { keys:['glycomet','metformin','glucophage','obimet'],       salt:'Metformin 500mg',      branded:'₹30 / 15 tabs',   generic:'₹3 / 15 tabs',   save:90 },
  { keys:['metformin 1000','glycomet gp'],                    salt:'Metformin 1000mg',     branded:'₹55 / 15 tabs',   generic:'₹6 / 15 tabs',   save:89 },
  { keys:['glimepiride','amaryl','glimisave'],                 salt:'Glimepiride 2mg',      branded:'₹60 / 15 tabs',   generic:'₹8 / 15 tabs',   save:87 },
  { keys:['voglibose','volix','vogsafe'],                      salt:'Voglibose 0.3mg',      branded:'₹85 / 15 tabs',   generic:'₹12 / 15 tabs',  save:86 },
  { keys:['sitagliptin','januvia','zitaglip'],                 salt:'Sitagliptin 100mg',    branded:'₹280 / 7 tabs',   generic:'₹55 / 7 tabs',   save:80 },

  // Steroids
  { keys:['wysolone','prednisolone','omnacortil'],             salt:'Prednisolone 5mg',     branded:'₹18 / 10 tabs',   generic:'₹2 / 10 tabs',   save:89 },
  { keys:['dexamethasone','dexona','decadron'],                salt:'Dexamethasone 0.5mg',  branded:'₹15 / 10 tabs',   generic:'₹2 / 10 tabs',   save:87 },
  { keys:['betamethasone','betnesol'],                        salt:'Betamethasone 0.5mg',  branded:'₹25 / 10 tabs',   generic:'₹3 / 10 tabs',   save:88 },

  // Cholesterol
  { keys:['atorvastatin','atorva','lipitor','storvas'],        salt:'Atorvastatin 10mg',    branded:'₹65 / 15 tabs',   generic:'₹8 / 15 tabs',   save:88 },
  { keys:['rosuvastatin','rosutor','crestor'],                 salt:'Rosuvastatin 10mg',    branded:'₹120 / 15 tabs',  generic:'₹15 / 15 tabs',  save:87 },

  // Thyroid
  { keys:['thyrox','eltroxin','thyronorm','levothyroxine'],   salt:'Levothyroxine 50mcg',  branded:'₹35 / 30 tabs',   generic:'₹5 / 30 tabs',   save:86 },

  // Vitamins / Supplements
  { keys:['vitamin d','calcirol','cholecalciferol','d3'],      salt:'Vitamin D3 60000 IU',  branded:'₹45 / sachet',    generic:'₹10 / sachet',   save:78 },
  { keys:['vitamin b12','methylcobalamin','cobadex','neurobion'], salt:'Methylcobalamin 500mcg', branded:'₹60 / 10 tabs', generic:'₹8 / 10 tabs', save:87 },
  { keys:['calcium','shelcal','calcimax','caltrate'],          salt:'Calcium + Vit D3',     branded:'₹95 / 15 tabs',   generic:'₹14 / 15 tabs',  save:85 },
  { keys:['folic acid','folvite','fol'],                       salt:'Folic Acid 5mg',       branded:'₹12 / 30 tabs',   generic:'₹1 / 30 tabs',   save:92 },
  { keys:['iron','ferrous','orofer','autrin'],                  salt:'Ferrous Sulphate',     branded:'₹40 / 30 tabs',   generic:'₹5 / 30 tabs',   save:87 },
  { keys:['zinc','zincovit','zinconia'],                        salt:'Zinc Sulphate 20mg',   branded:'₹55 / 15 tabs',   generic:'₹7 / 15 tabs',   save:87 },

  // Respiratory
  { keys:['salbutamol','asthalin','ventolin','albuterol'],     salt:'Salbutamol 2mg',       branded:'₹18 / 10 tabs',   generic:'₹2 / 10 tabs',   save:89 },
  { keys:['budesonide','budecort','rhinocort'],                 salt:'Budesonide inhaler',   branded:'₹280 / inhaler',  generic:'₹65 / inhaler',  save:77 },
  { keys:['levosalbutamol','levolin','respules'],               salt:'Levosalbutamol',       branded:'₹95 / 10 tabs',   generic:'₹12 / 10 tabs',  save:87 },

  // Antifungal
  { keys:['fluconazole','flucos','forcan','diflucan'],         salt:'Fluconazole 150mg',    branded:'₹38 / 1 tab',     generic:'₹6 / 1 tab',     save:84 },
  { keys:['itraconazole','sporanox','itaspor','canditral'],    salt:'Itraconazole 100mg',   branded:'₹145 / 4 caps',   generic:'₹25 / 4 caps',   save:83 },

  // Pain / Nerve
  { keys:['pregabalin','lyrica','pregeb','pregalin'],          salt:'Pregabalin 75mg',      branded:'₹145 / 10 caps',  generic:'₹18 / 10 caps',  save:87 },
  { keys:['gabapentin','gabapin','neurontin'],                  salt:'Gabapentin 300mg',     branded:'₹95 / 10 caps',   generic:'₹12 / 10 caps',  save:87 },
  { keys:['tramadol','ultracet','contramal'],                   salt:'Tramadol 50mg',        branded:'₹65 / 10 tabs',   generic:'₹9 / 10 tabs',   save:86 },

  // Cough / Cold
  { keys:['benadryl','diphenhydramine'],                        salt:'Diphenhydramine syrup', branded:'₹85 / 100ml',    generic:'₹20 / 100ml',    save:76 },
  { keys:['ambroxol','ambrodil','mucolite'],                    salt:'Ambroxol 30mg',         branded:'₹35 / 10 tabs',  generic:'₹4 / 10 tabs',   save:89 },
  { keys:['dextromethorphan','alex','corex'],                   salt:'Dextromethorphan syrup', branded:'₹75 / 100ml',   generic:'₹18 / 100ml',    save:76 },

  // Antiparasitic
  { keys:['albendazole','zentel','bendex'],                     salt:'Albendazole 400mg',     branded:'₹20 / 1 tab',    generic:'₹3 / 1 tab',     save:85 },

  // Eye / Ear drops
  { keys:['ciprofloxacin eye','ciplox eye','ciloxan'],          salt:'Ciprofloxacin 0.3% eye drops', branded:'₹35 / 5ml', generic:'₹8 / 5ml',   save:77 },
  { keys:['tobramycin','tobrex','tobaflam'],                    salt:'Tobramycin eye drops',  branded:'₹75 / 5ml',      generic:'₹18 / 5ml',     save:76 },
];

/** Find price info for a medicine by name */
export function lookupPrice(medName) {
  const name = (medName || '').toLowerCase().trim();
  for (const entry of DB) {
    if (entry.keys.some(k => name.includes(k) || k.includes(name.split(' ')[0]))) {
      return entry;
    }
  }
  return null;
}

/** Get price data for array of medicines — instant, no API */
export function getMedicinePrices(medicines) {
  return medicines.map(med => {
    const found = lookupPrice(med.name);
    return {
      name:          med.name,
      dosage:        med.dosage || '',
      generic_name:  med.generic_name || found?.salt || '',
      salt:          found?.salt || med.generic_name || null,
      branded_price: found?.branded || null,
      generic_price: found?.generic || null,
      savings_pct:   found?.save   || 0,
      found:         !!found,
    };
  });
}
