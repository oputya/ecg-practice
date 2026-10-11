import {LEADS} from './domain.js';
const number=(id,label,unit,lead)=>({id,label,type:'number',unit,lead});
const choice=(id,label,options)=>({id,label,type:'choice',options:[...options,'Не определяется']});
export const descriptionGroups=[
 {id:'rhythm',title:'Ритм и проводимость',hint:'Сравните несколько циклов. Измерения времени — в отведении II.',fields:[
  choice('regularity','Регулярность',['Правильный ритм','Неправильный ритм']),
  choice('origin','Источник ритма',['Синусовый','Предсердный','АВ-соединение','Желудочковый']),
  number('rr','Средний R–R','с','II'),number('rate','ЧСС','/мин'),
  number('pq','P–Q(R)','с','II'),number('qrs','Длительность QRS','с','II'),
  number('vat-v1','Внутреннее отклонение','с','V1'),number('vat-v6','Внутреннее отклонение','с','V6'),
  choice('conduction','Проводимость',['Без выявленных нарушений','Синоатриальное нарушение','Внутрипредсердное нарушение','АВ-блокада','Внутрижелудочковое нарушение','Сочетанные нарушения']),
  choice('av-block','АВ-блокада',['Нет','I степень','II степень · Мобитц I','II степень · Мобитц II','II степень · 2:1','III степень']),
  choice('bundle-block','Внутрижелудочковое проведение',['Без выявленных нарушений','Блокада правой ножки','Блокада левой ножки','Блокада передней ветви левой ножки','Блокада задней ветви левой ножки','Другое нарушение'])]},
 {id:'axis',title:'ЭОС и повороты',hint:'ЭОС оценивайте по конечностным отведениям, переходную зону — по грудным.',fields:[
  number('angle','Угол α','°'),
  choice('axis','Положение ЭОС',['Нормальное','Горизонтальное','Вертикальное','Отклонение влево','Отклонение вправо']),
  choice('longitudinal','Поворот вокруг продольной оси',['Нет выраженного поворота','По часовой стрелке','Против часовой стрелки']),
  choice('transverse','Положение верхушки',['Нет выраженного поворота','Верхушкой вперёд','Верхушкой назад']),
  choice('transition','Переходная зона',[...LEADS.slice(6),'Между V1 и V2','Между V2 и V3','Между V3 и V4','Между V4 и V5','Между V5 и V6'])]},
 {id:'p',title:'Зубец P',hint:'Если отдельных P нет или их границы не видны, укажите это в поле наличия P.',fields:[
  choice('p-presence','Зубец P',['Определяется','Отсутствуют отдельные P','P скрыт или неразличим']),
  number('p-duration','Длительность P','с','II'),number('p-amplitude','Амплитуда P','мВ','II'),
  choice('p-polarity','Полярность P в II',['Положительный','Отрицательный','Двухфазный']),
  choice('p-shape','Форма P',['Без заметной деформации','Расщеплённый','Заострённый','Иная форма'])]},
 {id:'qrst',title:'Комплекс QRST',hint:'Измеряйте от изолинии. Амплитуда Q и глубина S — абсолютные величины.',fields:[
  number('q-duration','Длительность Q','с','II'),number('q-amplitude','Амплитуда Q','мВ','II'),
  number('q-ratio','Отношение Q / R','%','II'),number('r-amplitude','Амплитуда R','мВ','V5'),number('s-amplitude','Глубина S','мВ','V1'),
  choice('qrs-shape','Форма QRS',['Без заметной деформации','Расщепление R / R′','Зазубренность или уширение S','QS','Иная деформация']),
  number('j','Смещение точки J','мВ','II'),number('st-shift','Смещение ST · J + 80 мс','мВ','II'),
  choice('st-shape','Положение и форма ST в II',['На изолинии','Подъём','Горизонтальная депрессия','Косонисходящая депрессия','Косовосходящая депрессия']),
  number('t-amplitude','Амплитуда T','мВ','II'),
  choice('t-polarity','Полярность T в II',['Положительный','Отрицательный','Двухфазный']),
  choice('t-shape','Форма T',['Асимметричный','Симметричный','Заострённый','Уплощённый','Иная форма']),
  number('qt','QT','с','II'),number('qtc','QTc · Базетт','с','II')]},
 {id:'conclusion',title:'Заключение',hint:'Можно отметить несколько совместимых находок и добавить собственный текст.',fields:[
  {id:'conclusion',label:'Основные находки',type:'multiple',options:['ЭКГ в пределах нормы','Нарушение ритма','Нарушение проводимости','Признаки гипертрофии предсердий','Признаки гипертрофии правого желудочка','Признаки гипертрофии левого желудочка','Изменения ST–T','Другие изменения','Недостаточно данных']},
  {id:'comment',label:'Ваше заключение',type:'text'}]}
];
export const descriptionFields=descriptionGroups.flatMap(group=>group.fields);
export const descriptionScoredFields=descriptionFields.filter(field=>field.type!=='text');
// A brief interpretation still covers rhythm, conduction, axis, P, QRS, ST–T
// and the final synthesis. Additional measurements are a separate review.
export const quickDescriptionIds=['regularity','origin','rate','pq','qrs','axis','p-presence','p-shape','qrs-shape','st-shape','t-polarity','conclusion'];
export const fieldsForDescriptionMode=mode=>mode==='quick'?quickDescriptionIds.map(id=>descriptionScoredFields.find(field=>field.id===id)):descriptionScoredFields;
