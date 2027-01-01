import { COLOR } from "../data/clinica";
// nombre en el modelo → [etiqueta en español, ficha de la app]
export const NERVIOS: [RegExp, string, string?][] = [
  [/^Fascículo lateral/, "Fascículo lateral (esquemático)"], [/^Fascículo medial/, "Fascículo medial (esquemático)"],
  [/Long thoracic/, "Nervio torácico largo", "Torácico largo"],
  [/Suprascapular/, "Nervio supraescapular", "Supraescapular"],
  [/Axillary|Superior lateral brachial/, "Nervio axilar", "Axilar"],
  [/Musculocutaneous|Lateral antebrachial/, "Nervio musculocutáneo", "Musculocutáneo"],
  [/Communicating branch of median/, "Ramo comunicante mediano-cubital"],
  [/[Rr]adial nerve|Posterior interosseous|Posterior antebrachial|Inferior lateral brachial/, "Nervio radial", "Radial"],
  [/[Mm]edian nerve|Anterior interosseous/, "Nervio mediano", "Mediano"],
  [/[Uu]lnar/, "Nervio cubital", "Cubital"],
  [/Dorsal scapular/, "Nervio dorsal de la escápula"], [/subscapular/i, "Nervio subescapular"], [/Thoracodorsal/, "Nervio toracodorsal"],
  [/pectoral/, "Nervio pectoral"], [/Subclavian/, "Nervio subclavio"],
  [/division of superior trunk/, "División del tronco superior"], [/division of middle trunk/, "División del tronco medio"], [/division of inferior trunk/, "División del tronco inferior"],
  [/uperior trunk/, "Tronco superior"], [/iddle trunk/, "Tronco medio"], [/nferior trunk/, "Tronco inferior"], [/Posterior cord/, "Fascículo posterior"],
  [/Medial (ante)?brachial|medial antebrachial/, "Nervio cutáneo medial"],
  [/Medula/, "Médula espinal (esquemática)"],
  [/Ramo del plexo/, "Ramo del plexo"], [/Spinal ganglion/, "Ganglio espinal"], [/root of spinal nerve/, "Raíces espinales"], [/Cauda/, "Cauda equina"],
  [/Intercostal/, "Nervios intercostales"], [/ympathetic/, "Tronco simpático"], [/Vagus/, "Nervio vago"], [/Accessory/, "Nervio accesorio", "Accesorio"], [/Facial/, "Nervio facial"], [/Glosso/, "Nervio glosofaríngeo"],
  [/Posterior femoral|posterior femoral/, "Nervio cutáneo femoral posterior"], [/Lateral femoral/, "Nervio cutáneo femoral lateral", "Cutáneo femoral lateral"], [/enitofemoral/, "Nervio genitofemoral"], [/femoral nerve|Femoral nerve/, "Nervio femoral", "Femoral"],
  [/obturator|Obturator/, "Nervio obturador", "Obturador"], [/saphenous|Saphenous/, "Nervio safeno", "Femoral"], [/Sciatic/, "Nervio ciático", "Ciático"], [/deep fibular|Deep fibular/, "Nervio peroneo profundo", "Peroneo común"], [/uperficial fibular|dorsal cutaneous nerve of foot/, "Nervio peroneo superficial", "Peroneo común"], [/common fibular|Common fibular/, "Nervio peroneo común", "Peroneo común"],
  [/[Ss]ural/, "Nervio sural"], [/Tibial/, "Nervio tibial", "Tibial"], [/lateral plantar|Lateral plantar/, "Nervio plantar lateral", "Tibial"], [/medial plantar|Medial plantar/, "Nervio plantar medial", "Tibial"], [/Pudendal/, "Nervio pudendo"], [/gluteal/, "Nervio glúteo superior", "Glúteo superior"], [/Ilio-?inguinal/, "Nervio ilioinguinal"], [/Iliohypogastric/, "Nervio iliohipogástrico"], [/piriformis/, "Nervio del piriforme"], [/quadratus femoris/, "Nervio del cuadrado femoral"],
];
export const TRONCO: Record<string, RegExp> = { C5: /uperior trunk/, C6: /uperior trunk/, C7: /iddle trunk/, C8: /nferior trunk/, T1: /nferior trunk/ };
// inervación de la ficha (español) → nervio del modelo
export const DE_FICHA: [RegExp, RegExp][] = [
  [/^accesorio/i, /Accessory nerve/], [/^intercostales/i, /^Intercostal nerves/], [/dorsal de la/i, /Dorsal scapular/], [/torácico largo/i, /Long thoracic/], [/supraescapular/i, /Suprascapular/], [/axilar/i, /Axillary/], [/subescapular/i, /subscapular/i],
  [/toracodorsal/i, /Thoracodorsal/], [/pectoral/i, /pectoral/], [/musculocutáneo/i, /Musculocutaneous/], [/radial|interóseo posterior/i, /[Rr]adial nerve|Posterior interosseous/],
  [/mediano|interóseo anterior/i, /[Mm]edian nerve|Anterior interosseous/], [/cubital/i, /[Uu]lnar nerve/],
  [/^femoral/i, /^Femoral nerve/], [/obturador/i, /bturator/], [/glúteo superior/i, /Superior gluteal/], [/tibial/i, /^(Tibial|Sciatic) nerve/], [/peroneo profundo/i, /(Common|Deep) fibular nerve|^Sciatic/], [/peroneo superficial/i, /(Common|Superficial) fibular nerve|^Sciatic/], [/peroneo común/i, /Common fibular nerve/],
];
export const etiqueta = (n: string) => (COLOR[n] ? `Raíz ${n}` : NERVIOS.find(([r]) => r.test(n))?.[1] ?? "Nervio");
export const fichaNervio = (n: string) => (COLOR[n] ? n : NERVIOS.find(([r]) => r.test(n))?.[2]);
