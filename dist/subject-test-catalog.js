// Add a lesson when its actual tests are ready.
const pharmacologyLessons=[
 [7,'Витамины и остеопороз'],[8,'Гормоны 1'],[9,'Гормоны. Часть 2'],[10,'Адренергия'],[11,'Холинергия 1'],[12,'Холинергия 2'],[13,'Итоговое по синаптотропным'],[14,'Антисептические, дезинфицирующие, противогрибковые, противопаразитарные и инсектицидные средства'],[15,'Антибиотики 1 часть'],[16,'Антибиотики 2 часть'],[17,'Итоговое по ХТС']
];
// Topic order follows the course. Each ungrouped lesson gets its own topic.
export const pharmacologyTopics=[
 {id:'hormones',title:'Гормоны',lessons:[8,9]},
 {id:'synaptic',title:'Синаптотропные средства',lessons:[10,11,12],final:13},
 {id:'hts',title:'ХТС',lessons:[14,15,16],final:17}
];
export const subjectTestGroups=[
 {id:'colloquium-1',subject:'pathological-anatomy',title:'Коллоквиум 1'},
 {id:'colloquium-2',subject:'pathological-anatomy',title:'Коллоквиум 2'},
 {id:'colloquium-3',subject:'pathological-anatomy',title:'Коллоквиум 3'},
 {id:'path-final',label:'Итоговый зачёт',subject:'pathological-anatomy',title:'Итоговый зачёт · V семестр'},
 ...pharmacologyLessons.map(([number,title])=>({id:'lesson-'+number,subject:'pharmacology',number,name:title,title:'Занятие '+number+'. '+title}))
];
export const subjectTestCatalog=[
 {id:'path-40',subject:'pathological-anatomy',group:'path-final',title:'40балльник',description:'50 вопросов · Ситуационные задачи и разбор ответов',file:'./data/subject-tests/path-40.json'},
 {id:'micro-1',subject:'pathological-anatomy',group:'colloquium-1',title:'МИКРО-1',description:'Микропрепараты · 40 вопросов',file:'./data/subject-tests/micro-1.json'},
 {id:'macro-1',subject:'pathological-anatomy',group:'colloquium-1',title:'МАКРО-1',description:'Макропрепараты · 32 вопроса',file:'./data/subject-tests/macro-1.json'},
 {id:'macro-2',subject:'pathological-anatomy',group:'colloquium-2',title:'МАКРО-2',description:'Макропрепараты · 28 вопросов',file:'./data/subject-tests/macro-2.json'},
 {id:'micro-2',subject:'pathological-anatomy',group:'colloquium-2',title:'МИКРО-2',description:'Микропрепараты · 41 вопрос',file:'./data/subject-tests/micro-2.json'},
 {id:'micro-3',subject:'pathological-anatomy',group:'colloquium-3',title:'МИКРО-3',description:'Опухоли · 37 микрофотографий из методички',file:'./data/subject-tests/micro-3.json'},
 {id:'macro-3',subject:'pathological-anatomy',group:'colloquium-3',title:'МАКРО-3',description:'Опухоли · 54 фотографии макропрепаратов',file:'./data/subject-tests/macro-3.json'},
 {id:'pharm-7-topic',subject:'pharmacology',group:'lesson-7',title:'ТЕСТ ПО ТЕМЕ',description:'Витамины, остеопороз и хондропротекторы · 73 вопроса из сборника',file:'./data/subject-tests/pharm-7-topic.json'},
 {id:'pharm-7-drugs',subject:'pharmacology',group:'lesson-7',title:'ПРЕПАРАТЫ',description:'7 препаратов из рецептуры · 25 сложных вопросов',file:'./data/subject-tests/pharm-7-drugs.json'},
 {id:'pharm-8-topic',subject:'pharmacology',group:'lesson-8',title:'ТЕСТ ПО ТЕМЕ',description:'Гипофиз, щитовидная железа и диабет · 119 вопросов из сборника',file:'./data/subject-tests/pharm-8-topic.json'},
 {id:'pharm-8-drugs',subject:'pharmacology',group:'lesson-8',title:'ПРЕПАРАТЫ',description:'9 препаратов из рецептуры · 50 сложных вопросов',file:'./data/subject-tests/pharm-8-drugs.json'},
 {id:'pharm-9-topic',subject:'pharmacology',group:'lesson-9',title:'ТЕСТ ПО ТЕМЕ',description:'Кортикостероиды, половые гормоны и контрацепция · 75 вопросов из сборника',file:'./data/subject-tests/pharm-9-topic.json'},
 {id:'pharm-9-drugs',subject:'pharmacology',group:'lesson-9',title:'ПРЕПАРАТЫ',description:'8 препаратов из рецептуры · 50 сложных вопросов',file:'./data/subject-tests/pharm-9-drugs.json'},
 {id:'pharm-adrenergic-topic',subject:'pharmacology',group:'lesson-10',title:'ТЕСТ ПО ТЕМЕ',description:'Лекарственные средства, влияющие на функции адренергических синапсов · 100 вопросов из сборника',file:'./data/subject-tests/pharm-adrenergic-topic.json'},
 {id:'pharm-10-drugs',subject:'pharmacology',group:'lesson-10',title:'ПРЕПАРАТЫ',description:'Препараты рецептуры и темы · 30 сложных вопросов',file:'./data/subject-tests/pharm-10-drugs.json'},
 {id:'pharm-11-topic',subject:'pharmacology',group:'lesson-11',title:'ТЕСТ ПО ТЕМЕ',description:'Холиномиметики, ингибиторы АХЭ и М-холиноблокаторы · 77 вопросов из сборника',file:'./data/subject-tests/pharm-11-topic.json'},
 {id:'pharm-11-drugs',subject:'pharmacology',group:'lesson-11',title:'ПРЕПАРАТЫ',description:'Механизмы, сравнение препаратов и клинические ситуации · 35 сложных вопросов',file:'./data/subject-tests/pharm-11-drugs.json'},
 {id:'pharm-12-topic',subject:'pharmacology',group:'lesson-12',title:'ТЕСТ ПО ТЕМЕ',description:'Н-холиноблокаторы, миорелаксанты и средства, влияющие на афферентную иннервацию · 59 вопросов из сборника',file:'./data/subject-tests/pharm-12-topic.json'},
 {id:'pharm-13-topic',subject:'pharmacology',group:'lesson-13',title:'ОБЩИЙ ТЕСТ',description:'Все основные тесты занятий 10, 11 и 12 · 236 вопросов из сборника',file:'./data/subject-tests/pharm-13-topic.json'},
 {id:'pharm-13-graphic',kind:'graphic',subject:'pharmacology',group:'lesson-13',title:'ГРАФИЧЕСКИЕ ЗАДАЧИ',description:'10 заданий · 5 угадаек + 2 графические задачи + 3 соответствия',file:'./data/subject-tests/pharm-13-graphic.json'},
 {id:'pharm-13-drug-choice',subject:'pharmacology',group:'lesson-13',title:'ВЫБОР ПРЕПАРАТА',description:'54 задания методички, возрастной вариант и 46 дополнительных · 101 вопрос',file:'./data/subject-tests/pharm-13-drug-choice.json'},
 {id:'pharm-14-topic',subject:'pharmacology',group:'lesson-14',title:'ТЕСТ ПО ТЕМЕ',description:'Антисептики, противогрибковые и противопаразитарные средства · 108 вопросов из сборника',file:'./data/subject-tests/pharm-14-topic.json'},
 {id:'pharm-14-practice',kind:'graphic',subject:'pharmacology',group:'lesson-14',title:'УГАДАЙКИ + СОПОСТАВЛЕНИЯ',description:'25 угадаек + 25 сопоставлений · все 59 препаратов занятия',file:'./data/subject-tests/pharm-14-practice.json'},
 {id:'pharm-15-topic',subject:'pharmacology',group:'lesson-15',title:'ТЕСТ ПО ТЕМЕ',description:'Все группы антибиотиков · 134 вопроса из сборника',file:'./data/subject-tests/pharm-15-topic.json'},
 {id:'pharm-15-practice',kind:'graphic',subject:'pharmacology',group:'lesson-15',title:'УГАДАЙКИ + СОПОСТАВЛЕНИЯ',description:'25 угадаек + 25 сопоставлений · 65 препаратов занятия',file:'./data/subject-tests/pharm-15-practice.json'},
 {id:'pharm-16-topic',subject:'pharmacology',group:'lesson-16',title:'ТЕСТ ПО ТЕМЕ',description:'Сульфаниламиды, фторхинолоны, оксазолидиноны, нитрофураны, противотуберкулёзные и противовирусные средства · 139 вопросов',file:'./data/subject-tests/pharm-16-topic.json'},
 {id:'pharm-16-practice',kind:'graphic',subject:'pharmacology',group:'lesson-16',title:'УГАДАЙКИ + СОПОСТАВЛЕНИЯ',description:'25 угадаек + 25 сопоставлений · 62 препарата занятия',file:'./data/subject-tests/pharm-16-practice.json'},
 {id:'pharm-17-topic',subject:'pharmacology',group:'lesson-17',title:'ОБЩИЙ ТЕСТ',description:'Занятия 14–16 · 381 вопрос',file:'./data/subject-tests/pharm-17-topic.json'},
 {id:'pharm-17-graphic',kind:'graphic',subject:'pharmacology',group:'lesson-17',title:'ГРАФИЧЕСКИЕ ЗАДАЧИ',configurableAttempt:true,file:'./data/subject-tests/pharm-17-graphic.json'}
];
