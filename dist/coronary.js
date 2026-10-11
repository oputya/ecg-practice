// Teaching profiles, not patient diagnoses. Only I, II and chest leads are
// specified: the other limb leads are derived by the generator.
export const coronarySections={ischemia:'Ишемия',injury:'Повреждение',necrosis:'Некроз'};
export const coronaryGuide={
 ischemia:{title:'Изменения T · ишемия',description:'Сравнить положительный, отрицательный и двухфазный T. QRS в этих схемах сохранён.'},
 injury:{title:'Смещения ST · повреждение',description:'Сравнить депрессию, подъём ST и зеркальные признаки. Затем определить группу отведений.'},
 necrosis:{title:'Q/QS и стадии · некроз',description:'Разделить изменения QRS, примеры без Q с заданным условием и схемы стадий.'}
};
export const coronaryBranches={
 ischemia:{positive:'Положительный T',negative:'Отрицательный T',biphasic:'Двухфазный T'},
 injury:{depression:'Депрессия ST',elevation:'Подъём ST',mirror:'Зеркальные признаки'},
 necrosis:{q:'Q и QS',withoutQ:'Без Q · учебный контекст',stages:'Стадии'}
};
// A form group and a location are separate dimensions of the teaching example.
const classification={
 'ischemia-tall':['positive','Передняя группа','V2–V4'],
 'ischemia-anterior':['negative','Передняя группа','V2–V5'],
 'ischemia-inferior':['negative','Нижняя группа','II, III, aVF'],
 'ischemia-biphasic':['biphasic','Передняя группа','V2–V3'],
 'injury-horizontal':['depression','Несколько групп','I, II, V4–V6'],
 'injury-downsloping':['depression','Боковая группа','I, V4–V6'],
 'injury-diffuse':['depression','Распространённые изменения','несколько отведений, aVR'],
 'injury-anterior':['elevation','Передняя группа','V2–V4'],
 'injury-inferior':['elevation','Нижняя группа','II, III, aVF'],
 'injury-lateral':['elevation','Боковая группа','I, aVL, V5–V6'],
 'injury-posterior':['mirror','Задняя стенка · зеркальные признаки','V1–V3; прямые V7–V9 не записаны'],
 'necrosis-q':['q','Передняя группа','V2–V4'],
 'necrosis-qs':['q','Передняя группа','V1–V4'],
 'necrosis-inferior':['q','Нижняя группа','II, III, aVF'],
 'necrosis-lateral':['q','Боковая группа','I, aVL, V5–V6'],
 'necrosis-subendo':['withoutQ','Несколько групп','I, II, V4–V6'],
 'necrosis-intramural':['withoutQ','Передняя группа','V2–V4'],
 'necrosis-subepi':['withoutQ','Боковая группа','V4–V6'],
 'necrosis-acute':['stages','Передняя группа','V2–V4','Острая стадия · учебная схема'],
 'necrosis-scar':['stages','Передняя группа','V2–V4','Рубцовые изменения · учебная схема']
};
const chest=(leads,profile)=>Object.fromEntries(leads.map(l=>[l,{...profile}]));
const context='По одной ЭКГ нельзя достоверно установить гистологическую глубину некроза. Q/QS и отсутствие Q не равнозначны определённому слою поражения; здесь название задаёт учебный контекст.';
const cases=[
 ['ischemia-tall','Субэндокардиальная ишемия · схема T','ischemia',chest(['V2','V3','V4'],{t:.65}),'Классическая учебная схема: высокие симметричные положительные T в V2–V4 при неизменённом QRS. Форма T сама по себе не определяет слой ишемии.'],
 ['ischemia-anterior','Передняя ишемия · отрицательный T','ischemia',chest(['V2','V3','V4','V5'],{t:-.4}),'Симметричные отрицательные T в V2–V5. В учебной классификации — субэпикардиальная схема; инверсия T неспецифична и требует клинического контекста.'],
 ['ischemia-inferior','Нижняя ишемия · отрицательный T','ischemia',{I:{t:.12},II:{t:-.35}},'Отрицательные T в II, III и aVF; ST на изолинии. Сравните нижние отведения с I и aVL.'],
 ['ischemia-biphasic','Двухфазный T · V2–V3','ischemia',chest(['V2','V3'],{t:.22,biphasic:true}),'Положительная начальная и отрицательная конечная часть T в V2–V3. Это пример формы зубца, а не самостоятельный диагноз синдрома Wellens.'],
 ['injury-horizontal','Горизонтальная депрессия ST','injury',{I:{st:-.12},II:{st:-.10},...chest(['V4','V5','V6'],{st:-.18,t:.15})},'Горизонтальная депрессия ST в I, II и V4–V6. Смещение измеряют относительно TP; сравните уровень в точке J и через 0,08 с после неё.'],
 ['injury-downsloping','Косонисходящая депрессия ST','injury',{I:{st:-.08,slope:-.08},...chest(['V4','V5','V6'],{st:-.08,slope:-.10,t:-.15})},'ST опускается от точки J к началу T. В V4–V6 можно измерить различие начального и конечного уровня сегмента.'],
 ['injury-diffuse','Диффузная депрессия ST · подъём aVR','injury',{I:{st:-.14},II:{st:-.18},...chest(['V2','V3','V4','V5','V6'],{st:-.18,t:.12})},'Депрессия ST во многих отведениях и противоположный подъём в aVR. aVR вычислен из I и II; эта схема не устанавливает конкретную поражённую артерию.'],
 ['injury-anterior','Переднее повреждение · подъём ST','injury',{I:{st:.06},II:{st:-.10},...chest(['V2','V3','V4'],{st:.30,t:.48})},'Подъём ST в V2–V4; реципрокная депрессия в нижних отведениях. В этой модели QRS сохранён: подъём ST и некроз показаны раздельно.'],
 ['injury-inferior','Нижнее повреждение · подъём ST','injury',{I:{st:-.10},II:{st:.22}},'Подъём ST в II, III, aVF и реципрокная депрессия в I и aVL. Все конечностные отведения сохраняют алгебраическую связь.'],
 ['injury-lateral','Боковое повреждение · подъём ST','injury',{I:{st:.24},II:{st:.04},...chest(['V5','V6'],{st:.24,t:.4})},'Подъём ST в I, aVL, V5–V6. В III появляется противоположное смещение сегмента.'],
 ['injury-posterior','Заднее повреждение · зеркальные признаки','injury',chest(['V1','V2','V3'],{st:-.20,r:1.1,s:-.12,t:.35}),'В V1–V3 показаны зеркальная депрессия ST и преобладающий R. Для прямой оценки задней стенки нужны дополнительные V7–V9; здесь представлены стандартные 12 отведений.'],
 ['necrosis-q','Q-инфаркт · Q и сохранённый R','necrosis',chest(['V2','V3','V4'],{qwave:true,t:-.3}),'Широкий глубокий Q и уменьшенный, но сохранённый R в V2–V4; ST вернулся к изолинии. Классическая схема крупноочагового нетрансмурального поражения. '+context],
 ['necrosis-qs','QS-инфаркт · передняя стенка','necrosis',chest(['V1','V2','V3','V4'],{qs:true,t:-.25}),'Комплекс QS без положительного R в V1–V4. Классическая схема трансмурального поражения. '+context],
 ['necrosis-inferior','Q-инфаркт · нижняя стенка','necrosis',{I:{q:0,r:.6,s:-.08},II:{qwave:true,t:-.25}},'Патологический Q с сохранённым R в II, III и aVF. Локализацию сравнивают по группе смежных отведений. '+context],
 ['necrosis-lateral','Q-инфаркт · боковая стенка','necrosis',{I:{qwave:true,t:-.25},II:{q:0},...chest(['V5','V6'],{qwave:true,t:-.25})},'Глубокий широкий Q в I, aVL и V5–V6. '+context],
 ['necrosis-subendo','Некроз без Q · субэндокардиальный','necrosis',{I:{st:-.1},II:{st:-.08},...chest(['V4','V5','V6'],{st:-.15,t:-.2})},'Учебный контекст: субэндокардиальный некроз без патологического Q. Показаны депрессия ST и изменения T, при сохранённом QRS. '+context],
 ['necrosis-intramural','Некроз без Q · интрамуральный','necrosis',chest(['V2','V3','V4'],{t:-.4}),'Учебный контекст: интрамуральный некроз; патологический Q отсутствует, T отрицательный. Такая ЭКГ может выглядеть как ишемия. '+context],
 ['necrosis-subepi','Некроз без Q · субэпикардиальный','necrosis',chest(['V4','V5','V6'],{t:-.35}),'Учебный контекст: субэпикардиальный некроз без Q. Показаны изменения T в боковых отведениях; различие с интрамуральным вариантом нельзя установить по одной форме кривой. '+context],
 ['necrosis-acute','Острая стадия · Q, ST↑, T−','necrosis',chest(['V2','V3','V4'],{qwave:true,st:.25,t:-.30}),'Сочетание широкого Q, подъёма ST и отрицательного T в V2–V4 — учебная схема острой стадии Q-инфаркта. Стадия задаётся контекстом, а не точным временем от начала симптомов.'],
 ['necrosis-scar','Рубцовые изменения · сохранённый Q','necrosis',chest(['V2','V3','V4'],{qwave:true,t:.2}),'Сохраняющийся широкий Q при ST на изолинии и положительном T. Сравните с острой стадией и примером Q с отрицательным T.']
];
export const coronaryRecords=cases.map(([scenario,label,section,profiles,explanation])=>({id:'ibs-'+scenario,label,diagnosis:label,topic:'ischemia',section,branch:classification[scenario][0],location:classification[scenario][1],focusLeads:classification[scenario][2],stage:classification[scenario][3]??null,scenario,profiles,rr:.96,qrs:section==='necrosis'&&Object.values(profiles).some(p=>p.qwave||p.qs)?.10:.08,qt:.44,explanation}));
export const coronaryProfiles=Object.fromEntries(coronaryRecords.map(r=>[r.scenario,r.profiles]));
