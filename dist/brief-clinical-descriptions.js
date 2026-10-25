// Individual PTB-XL trace readings; book pages refer to criteria, not patient provenance.
export const briefClinicalDescriptions={
 "ptb-00003": {
  "recordId": "ptb-00003",
  "status": "trace-reviewed",
  "reviewMethod": "visual-12-lead-and-cycle",
  "recordSha256": "60b689479b76af5b84ba2b9ecdc120f51919d7725d27f5f4604ee6413cfb1c31",
  "signalSha256": "362a934f7caadbfa6701a48d59ca0a11210e9ddfc4a9dd7a3b6126625ea0177d",
  "items": [
   {
    "id": "regularity",
    "label": "Регулярность",
    "value": "Практически правильный желудочковый ритм",
    "explanation": "Последовательные QRS идут с небольшим изменением R–R; резких выпадений или преждевременных широких комплексов на фрагменте нет.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "90–92"
   },
   {
    "id": "origin",
    "label": "Источник ритма",
    "value": "Синусовая последовательность",
    "explanation": "Перед QRS в II различимы малые положительные P; в aVR предсердная полярность противоположна.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "92–95, 124–173"
   },
   {
    "id": "rate",
    "label": "ЧСС",
    "value": "Около 64/мин",
    "explanation": "Оценка по интервалам между просмотренными QRS за всю запись, а не по одному произвольно выбранному циклу.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "90–92"
   },
   {
    "id": "pq",
    "label": "P–Q(R)",
    "value": "P предшествует QRS с повторяющейся связью",
    "explanation": "P малой амплитуды; дрейф и шум затрудняют точное определение начала P и численного PR.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "75, 94–100"
   },
   {
    "id": "qrs",
    "label": "Длительность QRS",
    "value": "Комплексы визуально узкие",
    "explanation": "Нет устойчивого широкого конечного компонента, характерного для полной блокады ножки.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "76–81, 95–100"
   },
   {
    "id": "axis",
    "label": "Положение ЭОС",
    "value": "I положительное; aVF малоамплитудное",
    "explanation": "Картина близка к горизонтальному направлению. Точный угол не вычисляется по шумному малому комплексу одного отведения.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "101–113"
   },
   {
    "id": "p-presence",
    "label": "Зубец P",
    "value": "Отдельные P видны перед QRS",
    "explanation": "В II они небольшие, поэтому их следует сравнивать в нескольких последовательных циклах.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "72–75, 92–95"
   },
   {
    "id": "p-shape",
    "label": "Форма P",
    "value": "P без устойчивой заметной деформации",
    "explanation": "Выраженного широкого двухвершинного или высокого заострённого P во II не видно.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "74–75, 241–246"
   },
   {
    "id": "qrs-shape",
    "label": "Форма QRS",
    "value": "Справа преобладает S, слева — R",
    "explanation": "V1–V2 преимущественно отрицательные, V4–V6 положительные; переходная картина находится около V3.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "76–81, 121"
   },
   {
    "id": "st-shape",
    "label": "Положение и форма ST в II",
    "value": "Оценка ST ограничена дрейфом в нижних отведениях",
    "explanation": "II, III и aVF имеют подвижную изолинию. Её смещение нельзя автоматически считать регионарной депрессией ST.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "82, 121–122"
   },
   {
    "id": "t-polarity",
    "label": "Полярность T в II",
    "value": "T во II положительный; в aVR и V1 отрицательный",
    "explanation": "Такая разница знаков между отведениями совместима с обычной реполяризацией и не означает сама по себе ишемию.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "82–86, 122"
   },
   {
    "id": "conclusion",
    "label": "Основные находки",
    "value": "Синусовый ритм с помехами и дрейфом изолинии",
    "explanation": "Исходное заключение PTB-XL — нормальная ЭКГ; качество отдельных отведений ограничивает точные измерения.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "71–123"
   }
  ]
 },
 "ptb-00286": {
  "recordId": "ptb-00286",
  "status": "trace-reviewed",
  "reviewMethod": "visual-12-lead-and-cycle",
  "recordSha256": "1ad0e8c04c73d625bb6a2a04662698f93ba5a863e1e395ff333b54463553584c",
  "signalSha256": "a7602ea2777e93b9e0c140f3e6e24aa22ad6b2a32c4dbbef86cc24ede3a25ac1",
  "items": [
   {
    "id": "regularity",
    "label": "Регулярность",
    "value": "Практически правильные R–R",
    "explanation": "Комплексы повторяются приблизительно через 1,1 с; существенных пауз и выпадений на фрагменте нет.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "90–92"
   },
   {
    "id": "origin",
    "label": "Источник ритма",
    "value": "Синусовый ритм",
    "explanation": "Перед изменёнными желудочковыми комплексами видны небольшие P; широкая форма QRS не меняет предсердный источник автоматически.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "92–95, 124–173"
   },
   {
    "id": "rate",
    "label": "ЧСС",
    "value": "Около 55/мин",
    "explanation": "Подсчёт по просмотренным интервалам между QRS подтверждает редкий желудочковый ритм.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "90–92"
   },
   {
    "id": "pq",
    "label": "P–Q(R)",
    "value": "P–QRS сохраняют последовательную связь",
    "explanation": "Из-за малой амплитуды P точный PR оценивается с ограничениями; признаки блокады ножки оцениваются по QRS.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "75, 94–100"
   },
   {
    "id": "qrs",
    "label": "Длительность QRS",
    "value": "Устойчиво расширенные QRS",
    "explanation": "Ширина и деформация повторяются во всех циклах, а не ограничены единичной экстрасистолой.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "76–81, 95–100"
   },
   {
    "id": "axis",
    "label": "Положение ЭОС",
    "value": "Левое направление",
    "explanation": "I и aVL преимущественно положительные, III и aVF отрицательные; это согласуется с левым направлением в исходном заключении.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "101–113"
   },
   {
    "id": "p-presence",
    "label": "Зубец P",
    "value": "Отдельные малые P представлены",
    "explanation": "Их легче искать перед одинаковыми желудочковыми комплексами в нескольких отведениях.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "72–75, 92–95"
   },
   {
    "id": "p-shape",
    "label": "Форма P",
    "value": "Предсердная форма малой амплитуды",
    "explanation": "По этой записи не устанавливается отдельный предсердный синдром только из-за слабой видимости P.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "74–75, 241–246"
   },
   {
    "id": "qrs-shape",
    "label": "Форма QRS",
    "value": "Глубокие QS/rS справа и широкие R слева",
    "explanation": "V1–V4 преимущественно отрицательные, I и aVL имеют изменённые положительные комплексы; картина поддерживает БЛНПГ.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "76–81, 121"
   },
   {
    "id": "st-shape",
    "label": "Положение и форма ST в II",
    "value": "Вторичные разнонаправленные изменения ST",
    "explanation": "В правых и средних грудных отведениях ST направлен противоположно главному QRS; изолированная оценка ишемии по этому признаку неверна.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "82, 121–122"
   },
   {
    "id": "t-polarity",
    "label": "Полярность T в II",
    "value": "T положительный справа, отрицательный в I/aVL и части левых отведений",
    "explanation": "Направление T сопоставляется с изменённым QRS: здесь выражена вторичная дискордантная реполяризация.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "82–86, 122"
   },
   {
    "id": "conclusion",
    "label": "Основные находки",
    "value": "Синусовый ритм, левое направление оси, картина БЛНПГ",
    "explanation": "Причина блокады по одной записи не устанавливается. Упоминание ишемической причины в отчёте базы не является её доказательством.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "180–240"
   }
  ]
 },
 "ptb-00903": {
  "recordId": "ptb-00903",
  "status": "trace-reviewed",
  "reviewMethod": "visual-12-lead-and-cycle",
  "recordSha256": "85e342aeeddf553a2b73e7a7ce71c6adb70726c666f5476058be0ca5af2bb4fd",
  "signalSha256": "7124dde76711e045a164602e79f049df08ddc3b93bcf3aca9d63847c50f3ce29",
  "items": [
   {
    "id": "regularity",
    "label": "Регулярность",
    "value": "Практически правильный ритм",
    "explanation": "R–R меняются плавно и немного; очередность желудочковых комплексов сохраняется.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "90–92"
   },
   {
    "id": "origin",
    "label": "Источник ритма",
    "value": "Синусовый ритм",
    "explanation": "Положительные P во II предшествуют повторяющимся QRS; нет оснований называть ритм желудочковым только из-за их формы.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "92–95, 124–173"
   },
   {
    "id": "rate",
    "label": "ЧСС",
    "value": "Около 85/мин",
    "explanation": "Средняя частота оценена по просмотренному ряду желудочковых событий за 10 секунд.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "90–92"
   },
   {
    "id": "pq",
    "label": "P–Q(R)",
    "value": "Повторяющаяся последовательность P–QRS",
    "explanation": "P положительные и идут перед каждым QRS. Начало QRS отличают от позднего R′: интервал PR заканчивается у начала желудочкового комплекса.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "75, 94–100"
   },
   {
    "id": "qrs",
    "label": "Длительность QRS",
    "value": "Расширены за счёт конечной части",
    "explanation": "В правых грудных отведениях заметен поздний положительный компонент; во II виден растянутый конечный S.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "76–81, 95–100"
   },
   {
    "id": "axis",
    "label": "Положение ЭОС",
    "value": "Оценка ограничена низким вольтажом конечностных QRS",
    "explanation": "В I выражен S, а комплексы нижних отведений малы. Низкая амплитуда затрудняет точное определение результирующего направления.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "101–113"
   },
   {
    "id": "p-presence",
    "label": "Зубец P",
    "value": "P видны перед QRS",
    "explanation": "На увеличенном II предсердные волны отделены от следующего желудочкового комплекса.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "72–75, 92–95"
   },
   {
    "id": "p-shape",
    "label": "Форма P",
    "value": "P во II положительные, сходной формы",
    "explanation": "Смена формы P между циклами или самостоятельная более частая предсердная серия не прослеживается.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "74–75, 241–246"
   },
   {
    "id": "qrs-shape",
    "label": "Форма QRS",
    "value": "Поздний R′ в V1 и конечный S в левых отведениях",
    "explanation": "Совокупность правогрудной и левогрудной формы соответствует картине блокады правой ножки, указанной в аннотации.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "76–81, 121"
   },
   {
    "id": "st-shape",
    "label": "Положение и форма ST в II",
    "value": "Дрейф V4 мешает оценке ST на всём протяжении",
    "explanation": "В V4 исходный уровень заметно меняется в середине записи; сравнивают сегмент с ближайшей местной изолинией.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "82, 121–122"
   },
   {
    "id": "t-polarity",
    "label": "Полярность T в II",
    "value": "T в V1 отрицательный; в большинстве остальных грудных положительный",
    "explanation": "Правогрудную инверсию сопоставляют с поздним R′; нельзя переносить её автоматически на все V1–V6.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "82–86, 122"
   },
   {
    "id": "conclusion",
    "label": "Основные находки",
    "value": "Синусовый ритм с картиной БПНПГ и низким конечностным вольтажом",
    "explanation": "Дополнительно сохранён исходный дрейф изолинии. По короткому фрагменту не назначается причина блокады.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "180–240"
   }
  ]
 },
 "ptb-00012": {
  "recordId": "ptb-00012",
  "status": "trace-reviewed",
  "reviewMethod": "visual-12-lead-and-cycle",
  "recordSha256": "f3e0521ae31f0a3f9ca6919601a8fb7e6321bf28eb6447b5b5c8a649daf16040",
  "signalSha256": "cde8e9186c0db9facee5351496a38b310f70779d51b00d38a7ea4b13f8c1cac8",
  "items": [
   {
    "id": "regularity",
    "label": "Регулярность",
    "value": "Практически правильные редкие QRS",
    "explanation": "R–R приблизительно 1,2–1,35 с, с небольшими плавными колебаниями без выпадения отдельных комплексов.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "90–92"
   },
   {
    "id": "origin",
    "label": "Источник ритма",
    "value": "Синусовый ритм",
    "explanation": "Малые положительные P во II стоят перед QRS; брадикардия сама по себе не означает АВ- или желудочковый источник.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "92–95, 124–173"
   },
   {
    "id": "rate",
    "label": "ЧСС",
    "value": "Около 47/мин",
    "explanation": "Оценка по интервалам между просмотренными QRS подтверждает синусовую брадикардию.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "90–92"
   },
   {
    "id": "pq",
    "label": "P–Q(R)",
    "value": "Постоянная последовательность P–QRS",
    "explanation": "Все различимые P сопровождаются узкими QRS; признаков периодического выпадения желудочкового ответа нет.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "75, 94–100"
   },
   {
    "id": "qrs",
    "label": "Длительность QRS",
    "value": "Визуально узкие",
    "explanation": "Комплексы одинаковы от цикла к циклу, без устойчивого расширенного конечного зубца.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "76–81, 95–100"
   },
   {
    "id": "axis",
    "label": "Положение ЭОС",
    "value": "Без грубого фронтального отклонения",
    "explanation": "I, II и aVF преимущественно положительные; точное число градусов по этой записи не задаётся.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "101–113"
   },
   {
    "id": "p-presence",
    "label": "Зубец P",
    "value": "Отдельные P сохранены",
    "explanation": "Они невысокие, но повторяются в предсказуемом месте перед каждым QRS.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "72–75, 92–95"
   },
   {
    "id": "p-shape",
    "label": "Форма P",
    "value": "Малые положительные P во II",
    "explanation": "Выраженной заострённости или устойчивого двухвершинного уширения на просмотренном участке нет.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "74–75, 241–246"
   },
   {
    "id": "qrs-shape",
    "label": "Форма QRS",
    "value": "Обычная грудная прогрессия R/S",
    "explanation": "В V1–V2 преобладает S, далее растёт R, в V4–V6 желудочковые комплексы положительные.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "76–81, 121"
   },
   {
    "id": "st-shape",
    "label": "Положение и форма ST в II",
    "value": "Без убедительного согласованного регионарного смещения ST",
    "explanation": "Небольшие изменения уровня оценивают относительно местной изолинии; выраженной горизонтальной депрессии на фрагменте нет.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "82, 121–122"
   },
   {
    "id": "t-polarity",
    "label": "Полярность T в II",
    "value": "T положительный в I, II и V2–V6; отрицательный в aVR и V1",
    "explanation": "Различия между правыми грудными, aVR и остальными отведениями сами по себе не образуют ишемическую локализацию.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "82–86, 122"
   },
   {
    "id": "conclusion",
    "label": "Основные находки",
    "value": "Синусовая брадикардия около 47/мин",
    "explanation": "На этом фрагменте нет выпадений QRS или явной деформации желудочковых комплексов; клиническую причину редкого ритма ЭКГ не определяет.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "124–173"
   }
  ]
 },
 "ptb-00037": {
  "recordId": "ptb-00037",
  "status": "trace-reviewed",
  "reviewMethod": "visual-12-lead-and-cycle",
  "recordSha256": "3855b25ae13a6717cd5b787fbc515ca359571539b8aa98762909f33f1c6e18ab",
  "signalSha256": "dc6d2d33265b6fc05e80415d5f2460c3c7d0a3fb8a78229e87a8d4652457e544",
  "items": [
   {
    "id": "regularity",
    "label": "Регулярность",
    "value": "Неравные R–R",
    "explanation": "Большинство интервалов около 1,04–1,10 с; один цикл заметно короче, около 0,84 с. Ритм нельзя назвать строго правильным.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "90–92"
   },
   {
    "id": "origin",
    "label": "Источник ритма",
    "value": "В исходном заключении — синусовая аритмия",
    "explanation": "P малой амплитуды лучше сопоставлять в II и V1. Их слабая видимость ограничивает проверку предсердного источника укороченного цикла.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "92–95, 124–173"
   },
   {
    "id": "rate",
    "label": "ЧСС",
    "value": "В среднем около 58/мин",
    "explanation": "Средняя частота по всему ряду QRS не передаёт колебания отдельных R–R.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "90–92"
   },
   {
    "id": "pq",
    "label": "P–Q(R)",
    "value": "Перед QRS различимы малые предсердные волны",
    "explanation": "Для точного PR необходимо уверенно видеть начало P; на этом фрагменте низкая амплитуда мешает такому измерению.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "75, 94–100"
   },
   {
    "id": "qrs",
    "label": "Длительность QRS",
    "value": "Визуально узкие комплексы",
    "explanation": "Укороченный цикл не сопровождается явно широким деформированным желудочковым комплексом.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "76–81, 95–100"
   },
   {
    "id": "axis",
    "label": "Положение ЭОС",
    "value": "Без грубого фронтального отклонения",
    "explanation": "I, II и aVF преимущественно положительные, III малоамплитудное; точный угол по одному малому комплексу не определяется.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "101–113"
   },
   {
    "id": "p-presence",
    "label": "Зубец P",
    "value": "P малой амплитуды",
    "explanation": "Во II они видны не во всех циклах одинаково хорошо; в V1 перед QRS различим небольшой отрицательный компонент.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "72–75, 92–95"
   },
   {
    "id": "p-shape",
    "label": "Форма P",
    "value": "Форма P оценивается с ограничениями",
    "explanation": "Слабая предсердная волна не позволяет уверенно различить небольшое изменение формы при укороченном цикле.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "74–75, 241–246"
   },
   {
    "id": "qrs-shape",
    "label": "Форма QRS",
    "value": "Справа преобладает S, слева — R",
    "explanation": "Сохраняется грудная прогрессия без стойкой формы полной блокады ножки.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "76–81, 121"
   },
   {
    "id": "st-shape",
    "label": "Положение и форма ST в II",
    "value": "Без убедительного регионарного смещения ST",
    "explanation": "Помехи в III оцениваются вместе с соседними отведениями и ближайшей изолинией.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "82, 121–122"
   },
   {
    "id": "t-polarity",
    "label": "Полярность T в II",
    "value": "T положительный во II и левых грудных, отрицательный в aVR/V1",
    "explanation": "Полярность сравнивают между отведениями; единичный отрицательный T в V1 сам по себе не устанавливает ишемию.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "82–86, 122"
   },
   {
    "id": "conclusion",
    "label": "Основные находки",
    "value": "Неравные R–R; в отчёте — синусовая аритмия",
    "explanation": "Дыхательный механизм или предсердную экстрасистолу нельзя устанавливать только по одному короткому R–R при слабой видимости P.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "124–173"
   }
  ]
 },
 "ptb-00698": {
  "recordId": "ptb-00698",
  "status": "trace-reviewed",
  "reviewMethod": "visual-12-lead-and-cycle",
  "recordSha256": "fb1ac12faa9fc2dc848eb12007087cf30d849cd16c4a8acedf3c1a6123fd39fd",
  "signalSha256": "82ca5040dfa2052c498b56d622be41f743336ab8abe7a661641e56eb1bd2b3dc",
  "items": [
   {
    "id": "regularity",
    "label": "Регулярность",
    "value": "Правильный частый ритм",
    "explanation": "R–R около 0,52–0,54 с, без выраженных пауз или внезапных выпадений.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "90–92"
   },
   {
    "id": "origin",
    "label": "Источник ритма",
    "value": "Синусовый ритм",
    "explanation": "Во II положительные P предшествуют узким QRS; предсердная последовательность повторяется.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "92–95, 124–173"
   },
   {
    "id": "rate",
    "label": "ЧСС",
    "value": "Около 113/мин",
    "explanation": "Частота рассчитана по просмотренным желудочковым событиям и соответствует тахикардии.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "90–92"
   },
   {
    "id": "pq",
    "label": "P–Q(R)",
    "value": "Повторяющаяся связь P–QRS",
    "explanation": "На высокой частоте следует отличать P от конца предыдущего T; одинаковая последовательность прослеживается во II.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "75, 94–100"
   },
   {
    "id": "qrs",
    "label": "Длительность QRS",
    "value": "Узкие QRS",
    "explanation": "Нет устойчивой широкой конечной части или серии широких эктопических комплексов.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "76–81, 95–100"
   },
   {
    "id": "axis",
    "label": "Положение ЭОС",
    "value": "Преимущественно вертикальное направление",
    "explanation": "II, III и aVF положительные, I малоамплитудное; это описание направления, без назначения точного угла.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "101–113"
   },
   {
    "id": "p-presence",
    "label": "Зубец P",
    "value": "P представлены перед QRS",
    "explanation": "Низкая амплитуда и помехи требуют сравнения нескольких циклов, особенно в чистом II.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "72–75, 92–95"
   },
   {
    "id": "p-shape",
    "label": "Форма P",
    "value": "Положительные небольшие P во II",
    "explanation": "Колебания шумной изолинии в I/aVL нельзя считать волнами трепетания только по их внешнему виду.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "74–75, 241–246"
   },
   {
    "id": "qrs-shape",
    "label": "Форма QRS",
    "value": "Обычная последовательность R/S в грудных отведениях",
    "explanation": "Переход от преимущественно отрицательного правогрудного комплекса к положительному левогрудному сохранён.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "76–81, 121"
   },
   {
    "id": "st-shape",
    "label": "Положение и форма ST в II",
    "value": "Оценка ST ограничена помехами",
    "explanation": "В I/aVL выражен высокочастотный шум, в V3 есть скачки изолинии; по ним нельзя надёжно определять регионарное смещение ST.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "82, 121–122"
   },
   {
    "id": "t-polarity",
    "label": "Полярность T в II",
    "value": "T положительный во II и V2–V6, отрицательный в aVR/V1",
    "explanation": "Полярность сопоставляют на участках без помех; шум не является самостоятельным изменением реполяризации.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "82–86, 122"
   },
   {
    "id": "conclusion",
    "label": "Основные находки",
    "value": "Синусовая тахикардия около 113/мин с помехами",
    "explanation": "Метка нормальной ЭКГ в исходной базе не отменяет учащение ритма и ограничения качества данного фрагмента.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "124–173"
   }
  ]
 },
 "ptb-00763": {
  "recordId": "ptb-00763",
  "status": "trace-reviewed",
  "reviewMethod": "visual-12-lead-and-cycle",
  "recordSha256": "bee8b43f07510ce615137f112d60c69c79cabd6cdb2bf61a2c064f44b91862ab",
  "signalSha256": "71520d1052ef61b6291e6823054e9e0a8b5c3d3d6cac2a8a55c85f4e9beb262c",
  "items": [
   {
    "id": "regularity",
    "label": "Регулярность",
    "value": "Синусовый фон с преждевременными комплексами",
    "explanation": "Около 3,06 и 8,11 с возникают ранние QRS: предшествующие интервалы около 0,56 с против обычных 0,85–0,91 с.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "90–92"
   },
   {
    "id": "origin",
    "label": "Источник ритма",
    "value": "Синусовый фон; в отчёте — предсердные экстрасистолы",
    "explanation": "Два ранних узкихQRS и изменение предшествующегоT согласуются с аннотацией. P′ по всей длительности ненадёжно отделим отT, поэтому точное предсердное время не подставлено.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "92–95, 124–173"
   },
   {
    "id": "rate",
    "label": "ЧСС",
    "value": "Средняя желудочковая частота около 71/мин",
    "explanation": "При экстрасистолии средняя частота и частота фонового синусового ритма не тождественны.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "90–92"
   },
   {
    "id": "pq",
    "label": "P–Q(R)",
    "value": "Для обычных циклов связь P–QRS повторяется",
    "explanation": "P′ раннего цикла частично скрыт в предыдущем T, поэтому один PR нельзя переносить на обычные и преждевременные сокращения.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "75, 94–100"
   },
   {
    "id": "qrs",
    "label": "Длительность QRS",
    "value": "Обычные и ранние QRS остаются узкими",
    "explanation": "Выраженной широкой деформации ранних комплексов на этом отрезке нет.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "76–81, 95–100"
   },
   {
    "id": "axis",
    "label": "Положение ЭОС",
    "value": "Горизонтальное или левое направление",
    "explanation": "I и II положительные, aVF малоамплитудное, III отрицательное; точное число градусов не задаётся.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "101–113"
   },
   {
    "id": "p-presence",
    "label": "Зубец P",
    "value": "СинусовыеP различимы; раннийP′ перекрываетT",
    "explanation": "Для обычных цикловP выделяется передQRS. Для двух ранних комплексов начало и конецP′ не заданы как точные границы: скрытая предсердная волна не дорисована.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "72–75, 92–95"
   },
   {
    "id": "p-shape",
    "label": "Форма P",
    "value": "Форма раннегоP′ не отделена отT надёжно",
    "explanation": "Отдельные изменения контура перед раннимиQRS оценивают в нескольких отведениях. Ни точную форму всейP′, ни расположение предсердного источника по этому наложению уверенно не устанавливают.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "74–75, 241–246"
   },
   {
    "id": "qrs-shape",
    "label": "Форма QRS",
    "value": "Сохранена грудная прогрессия R/S",
    "explanation": "Ранние комплексы по ширине близки к обычным, без стойкого желудочкового типа деформации.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "76–81, 121"
   },
   {
    "id": "st-shape",
    "label": "Положение и форма ST в II",
    "value": "Без убедительного нового регионарного сдвига ST",
    "explanation": "Наложение P′ на T изменяет вид отдельного цикла и не должно автоматически считаться ишемической динамикой.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "82, 121–122"
   },
   {
    "id": "t-polarity",
    "label": "Полярность T в II",
    "value": "T преимущественно положительный во II и V2–V6",
    "explanation": "В aVR T отрицательный, в V1 малый; цикл с наложенным P′ сравнивают с соседними обычными циклами.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "82–86, 122"
   },
   {
    "id": "conclusion",
    "label": "Основные находки",
    "value": "Синусовый фон; аннотация предсердной экстрасистолии",
    "explanation": "Преждевременность и узкийQRS видны непосредственно. Предсердная интерпретация учитывает исходное заключение и изменённый контурT; отдельное времяP′ и локализация источника остаются неустановленными.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "124–173"
   }
  ]
 },
 "ptb-02434": {
  "recordId": "ptb-02434",
  "status": "trace-reviewed",
  "reviewMethod": "visual-12-lead-and-cycle",
  "recordSha256": "c36f8179afc86bf080c85162cbae085c8edea030a3b10f658ef35144a7261854",
  "signalSha256": "4808129853f8aef5c0a3bbadac255e4c1b0ec25631f673ac5fa19e95f4b91718",
  "items": [
   {
    "id": "regularity",
    "label": "Регулярность",
    "value": "Фоновый ритм прерывается ранними широкими комплексами",
    "explanation": "Около 5,70 и 8,48 с видны преждевременные QRS; после них следуют удлинённые интервалы около 1,39 и 1,33 с.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "90–92"
   },
   {
    "id": "origin",
    "label": "Источник ритма",
    "value": "Синусовый фон с желудочковыми экстрасистолами",
    "explanation": "Обычным узким комплексам предшествуют P; ранние широкие комплексы резко отличаются по желудочковой форме.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "92–95, 124–173"
   },
   {
    "id": "rate",
    "label": "ЧСС",
    "value": "В среднем около 65/мин на этом фрагменте",
    "explanation": "Обычные R–R около 0,89–0,96 с. Указанная в исходном отчёте тахикардия не подтверждается данным десятисекундным отрезком.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "90–92"
   },
   {
    "id": "pq",
    "label": "P–Q(R)",
    "value": "P–QRS оценивают отдельно в обычных циклах",
    "explanation": "Перед широкими экстрасистолами самостоятельный P уверенно не выделяется; PR обычного цикла не описывает происхождение экстрасистолы.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "75, 94–100"
   },
   {
    "id": "qrs",
    "label": "Длительность QRS",
    "value": "Фоновые QRS узкие, экстрасистолические — широкие",
    "explanation": "Постоянную блокаду ножки нельзя диагностировать только по двум преждевременным широким комплексам.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "76–81, 95–100"
   },
   {
    "id": "axis",
    "label": "Положение ЭОС",
    "value": "Фоновая ось близка к горизонтальной или левой",
    "explanation": "В обычных циклах I и II положительные, III отрицательное, aVF малое. Ось экстрасистолы рассматривают отдельно.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "101–113"
   },
   {
    "id": "p-presence",
    "label": "Зубец P",
    "value": "Малые положительные P перед обычными QRS",
    "explanation": "У широких ранних комплексов предшествующая предсердная волна не определяется уверенно.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "72–75, 92–95"
   },
   {
    "id": "p-shape",
    "label": "Форма P",
    "value": "Фоновые P сходны между собой",
    "explanation": "По слабой видимости P около экстрасистолы нельзя утверждать отсутствие любой предсердной активности.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "74–75, 241–246"
   },
   {
    "id": "qrs-shape",
    "label": "Форма QRS",
    "value": "Резко деформированные ранние QRS",
    "explanation": "У них глубокие отрицательные комплексы в V1–V3 и широкие положительные в I/II и левых грудных отведениях.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "76–81, 121"
   },
   {
    "id": "st-shape",
    "label": "Положение и форма ST в II",
    "value": "При широких комплексах — вторичные изменения ST",
    "explanation": "Сегмент после экстрасистолы сравнивают с направлением её QRS, а не с изолированным обычным циклом.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "82, 121–122"
   },
   {
    "id": "t-polarity",
    "label": "Полярность T в II",
    "value": "Фоновые T небольшие, после экстрасистол изменены",
    "explanation": "В обычных циклах T во II и левых грудных малые положительные; экстрасистолическая реполяризация отличается.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "82–86, 122"
   },
   {
    "id": "conclusion",
    "label": "Основные находки",
    "value": "Синусовый фон с двумя желудочковыми экстрасистолами",
    "explanation": "Отчёт упоминает многоформность, но два комплекса не устанавливают число очагов. Тахикардии в представленном фрагменте нет.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "124–173"
   }
  ]
 },
 "ptb-07889": {
  "recordId": "ptb-07889",
  "status": "trace-reviewed",
  "reviewMethod": "visual-12-lead-and-cycle",
  "recordSha256": "e35e0008c68d56b14d0154ad548db53c1399d45738eb5556edd0fd29fb1b01e6",
  "signalSha256": "790d3b7382bfc2b64288c2d8895082a451b37f37df0e8e93c33c619bdb88dbe8",
  "items": [
   {
    "id": "regularity",
    "label": "Регулярность",
    "value": "Правильная тахикардия",
    "explanation": "QRS повторяются приблизительно через 0,37–0,39 с; нерегулярной желудочковой последовательности нет.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "90–92"
   },
   {
    "id": "origin",
    "label": "Источник ритма",
    "value": "Наджелудочковая тахикардия по исходному заключению",
    "explanation": "Регулярные узкие QRS поддерживают эту трактовку. Отдельные синусовые P перед каждым комплексом не выделяются уверенно.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "92–95, 124–173"
   },
   {
    "id": "rate",
    "label": "ЧСС",
    "value": "Около 160/мин",
    "explanation": "Оценка по последовательным просмотренным QRS относится к данному фрагменту, а не к другим этапам приступа.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "90–92"
   },
   {
    "id": "pq",
    "label": "P–Q(R)",
    "value": "Обычный PR не определяется уверенно",
    "explanation": "При частой тахикардии предсердная активность может сливаться с QRS или T; нельзя назначить синусовый PR по одному выступу изолинии.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "75, 94–100"
   },
   {
    "id": "qrs",
    "label": "Длительность QRS",
    "value": "Преимущественно узкие однотипные QRS",
    "explanation": "Нет устойчивой широкой желудочковой формы; ширина сама по себе не различает все механизмы наджелудочковой тахикардии.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "76–81, 95–100"
   },
   {
    "id": "axis",
    "label": "Положение ЭОС",
    "value": "Левое направление",
    "explanation": "I и aVL преимущественно положительные, III отрицательное; это согласуется с левым направлением в исходном отчёте.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "101–113"
   },
   {
    "id": "p-presence",
    "label": "Зубец P",
    "value": "Самостоятельные P уверенно не выделяются",
    "explanation": "Малые колебания после QRS требуют сопоставления во всех отведениях; по ним не устанавливается место эктопического очага.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "72–75, 92–95"
   },
   {
    "id": "p-shape",
    "label": "Форма P",
    "value": "Форма P отдельно не оценивается",
    "explanation": "Без уверенного выделения предсердной волны нельзя называть её нормальной, расширенной или ретроградной.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "74–75, 241–246"
   },
   {
    "id": "qrs-shape",
    "label": "Форма QRS",
    "value": "Однотипные комплексы с глубоким S справа",
    "explanation": "V1–V3 преимущественно отрицательные, в I/aVL и левых грудных выражен R.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "76–81, 121"
   },
   {
    "id": "st-shape",
    "label": "Положение и форма ST в II",
    "value": "Депрессия ST заметна в ряде отведений",
    "explanation": "Во II и части грудных отведений ST ниже ближайшего исходного уровня. Изменения на высокой частоте сами по себе не определяют коронарную причину.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "82, 121–122"
   },
   {
    "id": "t-polarity",
    "label": "Полярность T в II",
    "value": "T положительный в V2–V4",
    "explanation": "Реполяризация на частом ритме частично соседствует с предсердной активностью; отдельную волну нельзя оценивать вне полного цикла.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "82–86, 122"
   },
   {
    "id": "conclusion",
    "label": "Основные находки",
    "value": "Регулярная узкокомплексная тахикардия около 160/мин",
    "explanation": "Исходный отчёт предполагает АВ-тахикардию с дифференциацией других наджелудочковых механизмов; точный механизм и начало пароксизма этот фрагмент не доказывает.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "124–173"
   }
  ]
 },
 "ptb-08215": {
  "recordId": "ptb-08215",
  "status": "trace-reviewed",
  "reviewMethod": "visual-12-lead-and-cycle",
  "recordSha256": "58639475a1b1c36a2c5ee3cb4ce68cc872e7e85521324f9b691b7c215d4d84f4",
  "signalSha256": "9be4d7bde5d21eef390c104c11c4ccda6f383736fd0f7c502b0e1cc21b50a27c",
  "items": [
   {
    "id": "regularity",
    "label": "Регулярность",
    "value": "Неправильные R–R",
    "explanation": "Интервалы между настоящими QRS заметно различаются без повторяющейся периодики.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "90–92"
   },
   {
    "id": "origin",
    "label": "Источник ритма",
    "value": "Фибрилляция предсердий",
    "explanation": "Нет устойчивой последовательности одинаковых P перед каждым QRS; нерегулярность желудочков сочетается с мелкой предсердной активностью.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "92–95, 124–173"
   },
   {
    "id": "rate",
    "label": "ЧСС",
    "value": "В среднем около 82/мин",
    "explanation": "Подсчёт выполнен по настоящим QRS; скачок изолинии в конце записи не является дополнительным сокращением.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "90–92"
   },
   {
    "id": "pq",
    "label": "P–Q(R)",
    "value": "PR не определяется",
    "explanation": "При отсутствии отдельных повторяющихся P интервал от начала P до QRS не имеет обычного смысла.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "75, 94–100"
   },
   {
    "id": "qrs",
    "label": "Длительность QRS",
    "value": "Преимущественно узкие QRS",
    "explanation": "Комплексы сохраняют сходную форму несмотря на различную длительность предшествующих R–R.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "76–81, 95–100"
   },
   {
    "id": "axis",
    "label": "Положение ЭОС",
    "value": "Горизонтальное или левое направление",
    "explanation": "I положительное, III отрицательное, aVF малоамплитудное; точное положение оси требует осторожности при низком конечностном вольтаже.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "101–113"
   },
   {
    "id": "p-presence",
    "label": "Зубец P",
    "value": "Устойчивых синусовых P нет",
    "explanation": "Колебания изолинии не образуют одинаковую волну перед каждым желудочковым комплексом.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "72–75, 92–95"
   },
   {
    "id": "p-shape",
    "label": "Форма P",
    "value": "Мелкая нерегулярная предсердная активность",
    "explanation": "Параметры обычного зубца P, включая его ширину и форму, к такой активности не применяют.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "74–75, 241–246"
   },
   {
    "id": "qrs-shape",
    "label": "Форма QRS",
    "value": "Грудная прогрессия R/S сохранена",
    "explanation": "В V1–V2 преобладает S, в левых грудных — R; отдельной стойкой широкой блокады по форме не видно.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "76–81, 121"
   },
   {
    "id": "st-shape",
    "label": "Положение и форма ST в II",
    "value": "Оценка учитывает колебания и скачок изолинии",
    "explanation": "Конечный ступенчатый сдвиг одновременно в нескольких отведениях нельзя принимать за новый QRS или регионарное повреждение.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "82, 121–122"
   },
   {
    "id": "t-polarity",
    "label": "Полярность T в II",
    "value": "T положительный в большинстве грудных отведений",
    "explanation": "Неровная предсердная активность наслаивается на участки реполяризации, особенно при коротких циклах.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "82–86, 122"
   },
   {
    "id": "conclusion",
    "label": "Основные находки",
    "value": "Фибрилляция предсердий с частотой желудочков около 82/мин",
    "explanation": "Средняя частота не отменяет выраженной нерегулярности; причина аритмии и её длительность по этому отрезку не устанавливаются.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "124–173"
   }
  ]
 },
 "ptb-00023": {
  "recordId": "ptb-00023",
  "status": "trace-reviewed",
  "reviewMethod": "visual-12-lead-and-cycle",
  "recordSha256": "21a3ada389dfa0a439ad15cf4c8c47af17381e934cf89e12d5454130e97db171",
  "signalSha256": "2c30a2b66a8429fac5edbe936d205b2b1d5c28fef25f01a2991bd5035b5b88ba",
  "items": [
   {
    "id": "regularity",
    "label": "Регулярность",
    "value": "Практически правильный желудочковый ритм",
    "explanation": "R–R около 0,47 с, при этом предсердные колебания идут чаще желудочковых комплексов.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "90–92"
   },
   {
    "id": "origin",
    "label": "Источник ритма",
    "value": "Трепетание предсердий",
    "explanation": "Повторяющиеся F особенно видны в нижних отведениях и V1; обычной последовательности изолированных синусовых P нет.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "92–95, 124–173"
   },
   {
    "id": "rate",
    "label": "ЧСС",
    "value": "Желудочки около 128/мин; предсердия примерно вдвое чаще",
    "explanation": "На один желудочковый цикл приходятся примерно две предсердные волны, что соответствует проведению 2:1.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "90–92"
   },
   {
    "id": "pq",
    "label": "P–Q(R)",
    "value": "Обычный PR не измеряется",
    "explanation": "Отношение F к QRS описывают коэффициентом проведения; это не интервал от начала синусового P.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "75, 94–100"
   },
   {
    "id": "qrs",
    "label": "Длительность QRS",
    "value": "Узкие однотипные QRS",
    "explanation": "Правильная последовательность узких комплексов не исключает трепетание предсердий с постоянным проведением.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "76–81, 95–100"
   },
   {
    "id": "axis",
    "label": "Положение ЭОС",
    "value": "Близко к горизонтальному или левому направлению",
    "explanation": "I положительное, III отрицательное, aVF малоамплитудное; F усложняют оценку малых конечностных комплексов.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "101–113"
   },
   {
    "id": "p-presence",
    "label": "Зубец P",
    "value": "Вместо отдельных P — волны F",
    "explanation": "Между QRS сохраняется повторяющаяся предсердная активность, хорошо заметная в III/aVF и V1.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "72–75, 92–95"
   },
   {
    "id": "p-shape",
    "label": "Форма P",
    "value": "Регулярные волны трепетания",
    "explanation": "Отдельные F могут накладываться на QRS и T; их наличие проверяют по непрерывной последовательности в нескольких циклах.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "74–75, 241–246"
   },
   {
    "id": "qrs-shape",
    "label": "Форма QRS",
    "value": "Сходные узкие комплексы во всех циклах",
    "explanation": "Нет самостоятельной серии широких эктопических желудочковых комплексов.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "76–81, 121"
   },
   {
    "id": "st-shape",
    "label": "Положение и форма ST в II",
    "value": "ST частично перекрыт волнами F",
    "explanation": "Пилообразная предсердная активность изменяет уровень между комплексами; её нельзя полностью считать смещением ST.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "82, 121–122"
   },
   {
    "id": "t-polarity",
    "label": "Полярность T в II",
    "value": "Изолированная форма T оценивается с ограничениями",
    "explanation": "На T наслаиваются F, поэтому обычное описание полярности каждого T без учёта предсердной активности ненадёжно.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "82–86, 122"
   },
   {
    "id": "conclusion",
    "label": "Основные находки",
    "value": "Трепетание предсердий с проведением примерно 2:1",
    "explanation": "Желудочковая частота на данном фрагменте около 128/мин; по одному отрезку не оценивают эффект лечения или длительность аритмии.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "124–173"
   }
  ]
 },
 "ptb-00102": {
  "recordId": "ptb-00102",
  "status": "trace-reviewed",
  "reviewMethod": "visual-12-lead-and-cycle",
  "recordSha256": "f6cd7c9132415846af8e17c8b9691c45401bc1485c7ee956c1a9cfc229c13cb8",
  "signalSha256": "e452da6073a129c0fafa671798ed709c48eba05cccbbb5aed367bb38714ebfdb",
  "items": [
   {
    "id": "regularity",
    "label": "Регулярность",
    "value": "Практически правильные R–R",
    "explanation": "Комплексы повторяются примерно через 0,72 с, без выпадения желудочкового ответа.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "90–92"
   },
   {
    "id": "origin",
    "label": "Источник ритма",
    "value": "Синусовый ритм",
    "explanation": "Положительные P во II предшествуют каждому QRS и сохраняют сходную форму.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "92–95, 124–173"
   },
   {
    "id": "rate",
    "label": "ЧСС",
    "value": "Около 83/мин",
    "explanation": "Частота по ряду QRS находится в обычном диапазоне, несмотря на удлинённое предсердно-желудочковое проведение.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "90–92"
   },
   {
    "id": "pq",
    "label": "P–Q(R)",
    "value": "Удлинённый PR при проведении 1:1",
    "explanation": "P начинается заметно раньше QRS, интервал превышает 0,20 с; последовательность P–QRS сохраняется без выпадений.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "75, 94–100"
   },
   {
    "id": "qrs",
    "label": "Длительность QRS",
    "value": "Визуально узкие QRS",
    "explanation": "Задержка проведения до начала желудочкового комплекса не сопровождается обязательным расширением самого QRS.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "76–81, 95–100"
   },
   {
    "id": "axis",
    "label": "Положение ЭОС",
    "value": "Без выраженного отклонения влево или вправо",
    "explanation": "I и II положительные, aVF небольшой положительный; III преимущественно отрицательное.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "101–113"
   },
   {
    "id": "p-presence",
    "label": "Зубец P",
    "value": "Отдельный P перед каждым QRS",
    "explanation": "Предсердная волна отделена от комплекса длинным промежутком, что помогает заметить удлинение PR.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "72–75, 92–95"
   },
   {
    "id": "p-shape",
    "label": "Форма P",
    "value": "Небольшие положительные P во II",
    "explanation": "Сходная форма поддерживает единый предсердный источник; выраженная самостоятельная предсердная деформация не доминирует.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "74–75, 241–246"
   },
   {
    "id": "qrs-shape",
    "label": "Форма QRS",
    "value": "Глубокий S справа, выраженный R слева",
    "explanation": "В V1–V3 преобладает отрицательная часть, далее растёт положительный R.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "76–81, 121"
   },
   {
    "id": "st-shape",
    "label": "Положение и форма ST в II",
    "value": "Небольшая депрессия ST в боковых отведениях",
    "explanation": "Изменения в I/aVL и левых грудных рассматривают вместе с QRS и T; исходный отчёт допускает ишемию или перегрузку, но не доказывает их причину.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "82, 121–122"
   },
   {
    "id": "t-polarity",
    "label": "Полярность T в II",
    "value": "T малый в боковых отведениях, в aVL отрицательный",
    "explanation": "Уплощение и инверсия относятся к реполяризации и не объясняют сами по себе удлинённый PR.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "82–86, 122"
   },
   {
    "id": "conclusion",
    "label": "Основные находки",
    "value": "Синусовый ритм с АВ-блокадой I степени и изменениями ST–T",
    "explanation": "Все P проводятся к желудочкам. По одной записи нельзя выбрать между ишемической и иной причиной реполяризационных изменений.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "180–240"
   }
  ]
 },
 "ptb-14009": {
  "recordId": "ptb-14009",
  "status": "trace-reviewed",
  "reviewMethod": "visual-12-lead-and-cycle",
  "recordSha256": "7a9887fe5bfd369956bb49b872131fc152ec0f2529a7321104f9f1b3674a49c0",
  "signalSha256": "d8eb87c89ba62f443d9e76a13a3b7ed7df05a34b54c44255758d34ef246d7577",
  "items": [
   {
    "id": "regularity",
    "label": "Регулярность",
    "value": "Групповой желудочковый ритм с паузами",
    "explanation": "После серий QRS следуют более длинные R–R. Предсердные волны продолжаются; это не просто синусовая аритмия.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "90–92"
   },
   {
    "id": "origin",
    "label": "Источник ритма",
    "value": "Организованный предсердный ритм",
    "explanation": "Малые P лучше сопоставлять в II и V1: они идут и перед проведёнными комплексами, и во время двух пауз.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "92–95, 124–173"
   },
   {
    "id": "rate",
    "label": "ЧСС",
    "value": "Желудочки около83/мин; предсердия около96/мин",
    "explanation": "Ориентировочная оценка по просмотренным последовательностям за всю запись. Желудочковая частота ниже из-за непроведённых предсердных импульсов.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "90–92"
   },
   {
    "id": "pq",
    "label": "P–Q(R)",
    "value": "P–Q удлиняется в группах и вновь короче после паузы",
    "explanation": "Приблизительно0,24–0,35 с у проведённых циклов; два P не имеют следующего QRS. На фоне T точные начала требуют сравнения отведений, поэтому эти числа не служат ключами оценки.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "75, 94–100"
   },
   {
    "id": "qrs",
    "label": "Длительность QRS",
    "value": "Проведённые QRS визуально узкие",
    "explanation": "Размеченные комплексы занимают примерно0,06–0,07 с. Широкий желудочковый замещающий комплекс в этих паузах не дорисовывается.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "76–81, 95–100"
   },
   {
    "id": "axis",
    "label": "Положение ЭОС",
    "value": "Направление QRS влево",
    "explanation": "В I и aVL преобладает положительный комплекс, в III и aVF — отрицательный либо малоамплитудный. Точный угол здесь не вычислен.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "101–113"
   },
   {
    "id": "p-presence",
    "label": "Зубец P",
    "value": "Есть P без следующего желудочкового комплекса",
    "explanation": "Два таких P видны около4,2 и8,55 с. Они отличают выпадение проведения от исчезновения самого предсердного импульса.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "72–75, 92–95"
   },
   {
    "id": "p-shape",
    "label": "Форма P",
    "value": "Малые P, в V1 преимущественно отрицательный компонент",
    "explanation": "Часть P накладывается на конец T. Последовательное сравнение V1 с остальными отведениями помогает увидеть их, не принимая каждую неровность за новый P.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "74–75, 241–246"
   },
   {
    "id": "qrs-shape",
    "label": "Форма QRS",
    "value": "Повторяющиеся узкие комплексы",
    "explanation": "В I и aVL выражен R, в III — отрицательный комплекс; в V2–V6 преобладают положительные комплексы. Главный признак этого примера — отношение P и QRS.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "76–81, 121"
   },
   {
    "id": "st-shape",
    "label": "Положение и форма ST в II",
    "value": "Без убедительного регионарного смещения ST",
    "explanation": "В грудных отведениях ST переходит в положительные T. Наложение предсердных волн и небольшие помехи следует учитывать при сравнении с локальной изолинией.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "82, 121–122"
   },
   {
    "id": "t-polarity",
    "label": "Полярность T в II",
    "value": "T положительные в I, II и V2–V6",
    "explanation": "Во время увеличивающегося P–Q предсердная волна может появляться на фоне реполяризации предыдущего желудочкового комплекса.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "82–86, 122"
   },
   {
    "id": "conclusion",
    "label": "Основные находки",
    "value": "АВ-блокада II степени · Мобитц I",
    "explanation": "Групповое проведение, увеличение P–Q в целом, непроведённый P и более короткий P–Q после паузы согласуются с исходной аннотацией базы. Это учебная интерпретация, не заключение о лечении.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "180–240"
   }
  ]
 },
 "ptb-00959": {
  "recordId": "ptb-00959",
  "status": "trace-reviewed",
  "reviewMethod": "visual-12-lead-and-cycle",
  "recordSha256": "d03bba71dbf4e1c47ec9e3b2e07964c00692663f366268bfd5eae2bc2ee060ce",
  "signalSha256": "be6071d5222ad728b9f8f5ab8809a021be82524943f8926d4adbecd5ba1ef370",
  "items": [
   {
    "id": "regularity",
    "label": "Регулярность",
    "value": "Практически правильный редкий желудочковый ритм",
    "explanation": "QRS следуют примерно через 1,49 с, тогда как предсердные волны продолжаются значительно чаще.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "90–92"
   },
   {
    "id": "origin",
    "label": "Источник ритма",
    "value": "Независимые предсердная и желудочковая последовательности",
    "explanation": "P постепенно меняют положение относительно QRS; один предсердный импульс не задаёт каждому QRS постоянный PR.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "92–95, 124–173"
   },
   {
    "id": "rate",
    "label": "ЧСС",
    "value": "Желудочки около 40/мин",
    "explanation": "Предсердная активность заметно чаще, примерно 100/мин. Частоту предсердий и желудочков при диссоциации считают отдельно.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "90–92"
   },
   {
    "id": "pq",
    "label": "P–Q(R)",
    "value": "Постоянной связи P–QRS нет",
    "explanation": "P попадают на разные участки желудочкового цикла, иногда сливаясь с QRS или T; единый интервал PR не определяется.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "75, 94–100"
   },
   {
    "id": "qrs",
    "label": "Длительность QRS",
    "value": "QRS с изменённой конечной частью",
    "explanation": "В V1 виден поздний положительный компонент; ширину оценивают отдельно от самого факта полной АВ-диссоциации.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "76–81, 95–100"
   },
   {
    "id": "axis",
    "label": "Положение ЭОС",
    "value": "Преимущественно горизонтальное направление",
    "explanation": "I и II положительные, III отрицательное, aVF малое; оценка относится к замещающему желудочковому комплексу.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "101–113"
   },
   {
    "id": "p-presence",
    "label": "Зубец P",
    "value": "P сохраняются независимо от QRS",
    "explanation": "Положительные волны во II можно проследить между редкими желудочковыми комплексами.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "72–75, 92–95"
   },
   {
    "id": "p-shape",
    "label": "Форма P",
    "value": "P сходной формы, но с переменным наложением",
    "explanation": "Когда P совпадает с QRS или T, видимая форма суммарного сигнала меняется без смены предсердного источника.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "74–75, 241–246"
   },
   {
    "id": "qrs-shape",
    "label": "Форма QRS",
    "value": "Поздний R в V1 и конечные изменения QRS",
    "explanation": "Исходный отчёт указывает неполную блокаду правой ножки; поверхностная форма не доказывает точный уровень замещающего водителя.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "76–81, 121"
   },
   {
    "id": "st-shape",
    "label": "Положение и форма ST в II",
    "value": "Местами выражен дрейф исходного уровня",
    "explanation": "В V1 и V5 сегмент сравнивают с ближайшей изолинией, не перенося её уровень с начала записи.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "82, 121–122"
   },
   {
    "id": "t-polarity",
    "label": "Полярность T в II",
    "value": "T малые, частично перекрыты независимыми P",
    "explanation": "Разные сочетания предсердной волны с T могут создавать меняющуюся форму реполяризации от цикла к циклу.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "82–86, 122"
   },
   {
    "id": "conclusion",
    "label": "Основные находки",
    "value": "Полная АВ-диссоциация с замещающим ритмом около 40/мин",
    "explanation": "Независимые более частые P и редкие правильные QRS соответствуют полной АВ-блокаде; точный анатомический уровень по этой записи не определяется.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "180–240"
   }
  ]
 },
 "ptb-00041": {
  "recordId": "ptb-00041",
  "status": "trace-reviewed",
  "reviewMethod": "visual-12-lead-and-cycle",
  "recordSha256": "63f9b4bcd724af592b35ec3063d492d52b8d1f7b292ff6734e1475f48749cfac",
  "signalSha256": "3d80c010ee6609bd27b5ced90ae2804c6dea3e8413805116c2c5df87de04cc03",
  "items": [
   {
    "id": "regularity",
    "label": "Регулярность",
    "value": "Практически правильный ритм",
    "explanation": "R–R около 0,81–0,84 с, без выпадений или ранних широких комплексов.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "90–92"
   },
   {
    "id": "origin",
    "label": "Источник ритма",
    "value": "Синусовый ритм",
    "explanation": "Положительные P во II предшествуют каждому QRS.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "92–95, 124–173"
   },
   {
    "id": "rate",
    "label": "ЧСС",
    "value": "Около 73/мин",
    "explanation": "Средняя частота подтверждена последовательными желудочковыми комплексами.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "90–92"
   },
   {
    "id": "pq",
    "label": "P–Q(R)",
    "value": "Сохраняется проведение P–QRS 1:1",
    "explanation": "P отделён от QRS; нарушение внутрижелудочкового направления не означает автоматически АВ-блокаду.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "75, 94–100"
   },
   {
    "id": "qrs",
    "label": "Длительность QRS",
    "value": "Без выраженного уширения QRS",
    "explanation": "Форма изменена по фронтальному направлению, но не имеет типичной широкой формы полной БЛНПГ.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "76–81, 95–100"
   },
   {
    "id": "axis",
    "label": "Положение ЭОС",
    "value": "Выраженное отклонение влево",
    "explanation": "I/aVL положительные, II/III/aVF преимущественно отрицательные; отрицательный II усиливает значение левой оси.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "101–113"
   },
   {
    "id": "p-presence",
    "label": "Зубец P",
    "value": "Отдельные P перед каждым QRS",
    "explanation": "Во II хорошо различима малая положительная предсердная волна.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "72–75, 92–95"
   },
   {
    "id": "p-shape",
    "label": "Форма P",
    "value": "P сходной формы",
    "explanation": "Предсердная последовательность стабильна, несмотря на необычный знак желудочкового комплекса во II.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "74–75, 241–246"
   },
   {
    "id": "qrs-shape",
    "label": "Форма QRS",
    "value": "qR в aVL, rS в нижних отведениях",
    "explanation": "Левая ось вместе с этой формой поддерживает блокаду передней ветви левой ножки.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "76–81, 121"
   },
   {
    "id": "st-shape",
    "label": "Положение и форма ST в II",
    "value": "Небольшие изменения ST без согласованного регионарного подъёма",
    "explanation": "Уровень ST сопоставляют с местной изолинией и выраженным отрицательным QRS нижних отведений.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "82, 121–122"
   },
   {
    "id": "t-polarity",
    "label": "Полярность T в II",
    "value": "T положительный во II и грудных отведениях",
    "explanation": "Положительный T при отрицательном основном QRS нижних отведений сам по себе не доказывает ишемию.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "82–86, 122"
   },
   {
    "id": "conclusion",
    "label": "Основные находки",
    "value": "Синусовый ритм, картина блокады передней ветви левой ножки",
    "explanation": "Заключение опирается на выраженную левую ось и сочетание qR/rS, а не только на метку исходной базы.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "180–240"
   }
  ]
 },
 "ptb-07419": {
  "recordId": "ptb-07419",
  "status": "trace-reviewed",
  "reviewMethod": "visual-12-lead-and-cycle",
  "recordSha256": "6f1fb51e7d73bed0c0a4491ce19d59d669b8c066ccc7bcda6196a3777ff92962",
  "signalSha256": "4055798cc0cf45e9efed3c64b0e5607159114e19bb6619651e3d1f101fadf274",
  "items": [
   {
    "id": "regularity",
    "label": "Регулярность",
    "value": "Ритм с небольшим изменением R–R",
    "explanation": "Интервалы между соседними комплексами меняются примерно от0,69 до0,86с; нет отдельных ранних широких комплексов или выпадения QRS.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "90–92"
   },
   {
    "id": "origin",
    "label": "Источник ритма",
    "value": "Синусовый ритм",
    "explanation": "Положительные P воII последовательно предшествуют каждому QRS; предсердную волну сопоставляют с грудными отведениями.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "92–95, 124–173"
   },
   {
    "id": "rate",
    "label": "ЧСС",
    "value": "В среднем около80/мин",
    "explanation": "Приблизительная средняя частота по13 желудочковым комплексам. Изменение R–R делает мгновенную частоту неодинаковой.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "90–92"
   },
   {
    "id": "pq",
    "label": "P–Q(R)",
    "value": "Сохранена связь P–QRS1:1",
    "explanation": "Приблизительный P–Q около0,13–0,20с, без непроведённых P. Внутрижелудочковая блокада ветви сама по себе не означает АВ-блокаду. Границы учебные, не ключи измерительного теста.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "75, 94–100"
   },
   {
    "id": "qrs",
    "label": "Длительность QRS",
    "value": "QRS без выраженного уширения",
    "explanation": "Примерно0,08–0,09с по сопоставлению нескольких отведений. Изменение фронтального направления здесь существеннее длительности; это не форма полной БЛНПГ.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "76–81, 95–100"
   },
   {
    "id": "axis",
    "label": "Положение ЭОС",
    "value": "Правое направление электрической оси",
    "explanation": "ВI иaVL преобладает отрицательный комплекс, вIII иaVF — положительный. Точный угол не подставлен; важны сочетание отведений и морфология.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "101–113"
   },
   {
    "id": "p-presence",
    "label": "Зубец P",
    "value": "Различимые P перед13 QRS",
    "explanation": "ВоII видна небольшая положительная волна; ни на обработанном конце, ни между циклами дополнительные P не дорисованы.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "72–75, 92–95"
   },
   {
    "id": "p-shape",
    "label": "Форма P",
    "value": "P преимущественно сходной формы",
    "explanation": "ВоII P положительный и небольшой; небольшие неровности в отдельных каналах не доказывают смену предсердного источника.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "74–75, 241–246"
   },
   {
    "id": "qrs-shape",
    "label": "Форма QRS",
    "value": "rS вI/aVL, qR вIII/aVF",
    "explanation": "Сочетание формы с правой осью соответствует исходной аннотации блокады задней ветви. Вывод не основан только на длительности QRS или метке базы.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "76–81, 121"
   },
   {
    "id": "st-shape",
    "label": "Положение и форма ST в II",
    "value": "Нет убедительного согласованного регионарного подъёма ST",
    "explanation": "ST сравнивают с местной изолинией и соседними отведениями. ВысокиеT вV2 не следует автоматически принимать за подъём сегмента ST.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "82, 121–122"
   },
   {
    "id": "t-polarity",
    "label": "Полярность T в II",
    "value": "T положительный воII и большинстве грудных отведений",
    "explanation": "ВV2–V4 положительныеT хорошо различимы. НаправлениеT сопоставляют с QRS, а не объявляют любую разницу признаком ишемии.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "82–86, 122"
   },
   {
    "id": "conclusion",
    "label": "Основные находки",
    "value": "Картина, соответствующая аннотации блокады задней ветви",
    "explanation": "Синусовый ритм, правая ось и сочетание rS/qR. По Мурашко диагноз изолированной блокады требует исключить другие причины правой оси, в том числе гипертрофию правого желудочка; одна эта запись не заменяет клинической проверки.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "180–240"
   }
  ]
 },
 "ptb-00052": {
  "recordId": "ptb-00052",
  "status": "trace-reviewed",
  "reviewMethod": "visual-12-lead-and-cycle",
  "recordSha256": "3dde2c3f58301eff1019cd5fd6fe4cefd9edeaf1e1c9156516d97bd3aa3f050a",
  "signalSha256": "de797471c3c36e32b6f8633e40a2f6eec05080500211f28dd9b37467bc6687f3",
  "items": [
   {
    "id": "regularity",
    "label": "Регулярность",
    "value": "Умеренные плавные колебания R–R",
    "explanation": "Ритм немного урежается и учащается, без выпадения комплексов или длинных пауз.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "90–92"
   },
   {
    "id": "origin",
    "label": "Источник ритма",
    "value": "Синусовая последовательность",
    "explanation": "Малые положительные P во II стоят перед каждым QRS.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "92–95, 124–173"
   },
   {
    "id": "rate",
    "label": "ЧСС",
    "value": "В среднем около 77/мин",
    "explanation": "Частота усреднена по всей последовательности, поэтому не равна значению одного короткого R–R.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "90–92"
   },
   {
    "id": "pq",
    "label": "P–Q(R)",
    "value": "Сохраняется связь P–QRS",
    "explanation": "Низкая амплитуда P ограничивает точное численное измерение PR, но последовательность различима.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "75, 94–100"
   },
   {
    "id": "qrs",
    "label": "Длительность QRS",
    "value": "Без выраженного расширения как при полной БПНПГ",
    "explanation": "Конечный правогрудной компонент присутствует при сравнительно компактном QRS.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "76–81, 95–100"
   },
   {
    "id": "axis",
    "label": "Положение ЭОС",
    "value": "Без грубого фронтального отклонения",
    "explanation": "I, II и aVF положительные; III малоамплитудное.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "101–113"
   },
   {
    "id": "p-presence",
    "label": "Зубец P",
    "value": "P малые, но повторяются",
    "explanation": "Их лучше выделять по нескольким циклам во II, не принимая малую амплитуду за отсутствие P.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "72–75, 92–95"
   },
   {
    "id": "p-shape",
    "label": "Форма P",
    "value": "Выраженная деформация P не доминирует",
    "explanation": "По слабой предсердной волне нельзя уверенно назначить отдельную предсердную гипертрофию.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "74–75, 241–246"
   },
   {
    "id": "qrs-shape",
    "label": "Форма QRS",
    "value": "rSr′ в V1, выраженные R в левых грудных",
    "explanation": "Правогрудная форма поддерживает неполную БПНПГ; высокие грудные амплитуды в отчёте отдельно отмечены как вольтажные признаки.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "76–81, 121"
   },
   {
    "id": "st-shape",
    "label": "Положение и форма ST в II",
    "value": "Без выраженной боковой депрессии ST",
    "explanation": "Высокий R в V4–V5 здесь не сопровождается обязательной картиной бокового strain.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "82, 121–122"
   },
   {
    "id": "t-polarity",
    "label": "Полярность T в II",
    "value": "T положительный в II и V2–V6; в V1 малый",
    "explanation": "Правогрудную реполяризацию рассматривают вместе с rSr′, не распространяя изменение на все грудные отведения.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "82–86, 122"
   },
   {
    "id": "conclusion",
    "label": "Основные находки",
    "value": "Синусовый ритм с правогрудной формой неполной БПНПГ",
    "explanation": "Высокие вольтажи левых грудных комплексов сами по себе не доказывают анатомическую гипертрофию.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "180–240"
   }
  ]
 },
 "ptb-02145": {
  "recordId": "ptb-02145",
  "status": "trace-reviewed",
  "reviewMethod": "visual-12-lead-and-cycle",
  "recordSha256": "f7fe36c1e8b8b00503db8f76bb0df2875ba9cf926c91414ec12cfa5d1c1bbb46",
  "signalSha256": "a68ae7b024c2545e5a7fccdbef606357193a5a747a6b02ed0f5982aaab5bef2e",
  "items": [
   {
    "id": "regularity",
    "label": "Регулярность",
    "value": "Практически правильный ритм",
    "explanation": "Небольшие колебания R–R около 0,74–0,82 с не нарушают общую последовательность.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "90–92"
   },
   {
    "id": "origin",
    "label": "Источник ритма",
    "value": "Синусовая предсердная последовательность",
    "explanation": "Малые положительные P во II различимы до изменённого начала QRS.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "92–95, 124–173"
   },
   {
    "id": "rate",
    "label": "ЧСС",
    "value": "Около 77/мин",
    "explanation": "Частота получена по просмотренным желудочковым комплексам.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "90–92"
   },
   {
    "id": "pq",
    "label": "P–Q(R)",
    "value": "Короткий промежуток от P до изменённого начала QRS",
    "explanation": "Начало отсчитывают от пологой начальной части комплекса, а не только от его быстрого пика.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "75, 94–100"
   },
   {
    "id": "qrs",
    "label": "Длительность QRS",
    "value": "QRS с пологой начальной частью",
    "explanation": "Медленное начальное отклонение переходит в быструю часть комплекса; это важно для распознавания предвозбуждения.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "76–81, 95–100"
   },
   {
    "id": "axis",
    "label": "Положение ЭОС",
    "value": "Левое направление желудочкового комплекса",
    "explanation": "I/aVL положительные, III/aVF отрицательные. При предвозбуждении ось отражает изменённую последовательность активации.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "101–113"
   },
   {
    "id": "p-presence",
    "label": "Зубец P",
    "value": "Отдельные P представлены",
    "explanation": "В небольшом II предсердная волна отделяется от следующего желудочкового комплекса.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "72–75, 92–95"
   },
   {
    "id": "p-shape",
    "label": "Форма P",
    "value": "P небольшие положительные во II",
    "explanation": "Изменение начальной части QRS не следует описывать как деформацию предсердного зубца.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "74–75, 241–246"
   },
   {
    "id": "qrs-shape",
    "label": "Форма QRS",
    "value": "Пологий начальный подъём слева и отрицательное начало справа",
    "explanation": "Совокупность согласуется с аннотацией WPW; знак начального отклонения различается между отведениями.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "76–81, 121"
   },
   {
    "id": "st-shape",
    "label": "Положение и форма ST в II",
    "value": "ST–T изменены в боковых отведениях",
    "explanation": "При изменённой активации возможны вторичные изменения реполяризации; V6 дополнительно имеет выраженный дрейф.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "82, 121–122"
   },
   {
    "id": "t-polarity",
    "label": "Полярность T в II",
    "value": "T отрицательный в I/aVL; справа преимущественно положительный",
    "explanation": "Полярность сопоставляют с изменённым QRS. Сдвиги V6 оценивают относительно ближайшей изолинии.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "82–86, 122"
   },
   {
    "id": "conclusion",
    "label": "Основные находки",
    "value": "Картина предвозбуждения; исходная аннотация WPW",
    "explanation": "ЭКГ-признак не доказывает клинический синдром с приступами и не устанавливает точную локализацию дополнительного пути.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "180–240"
   }
  ]
 },
 "ptb-00138": {
  "recordId": "ptb-00138",
  "status": "trace-reviewed",
  "reviewMethod": "visual-12-lead-and-cycle",
  "recordSha256": "e1aa53c787fd3228ff528c3e8deec175f1a82dc1f3dc852b48417df9a0bc53d8",
  "signalSha256": "b6dd9699c85fed49c89a4cda76a26a45ddd466152a42213b0c75c52ee1f5d979",
  "items": [
   {
    "id": "regularity",
    "label": "Регулярность",
    "value": "Практически правильные R–R",
    "explanation": "Желудочковые комплексы следуют примерно через 0,65 с без выпадений.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "90–92"
   },
   {
    "id": "origin",
    "label": "Источник ритма",
    "value": "Синусовый ритм",
    "explanation": "Малые положительные P во II повторяются перед QRS.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "92–95, 124–173"
   },
   {
    "id": "rate",
    "label": "ЧСС",
    "value": "Около 93/мин",
    "explanation": "Расчёт по последовательным QRS подтверждает частоту данного фрагмента.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "90–92"
   },
   {
    "id": "pq",
    "label": "P–Q(R)",
    "value": "Стабильная последовательность P–QRS",
    "explanation": "Признаков периодического непроведения предсердных импульсов нет.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "75, 94–100"
   },
   {
    "id": "qrs",
    "label": "Длительность QRS",
    "value": "Визуально узкие комплексы",
    "explanation": "Большая амплитуда S или R не равна расширению QRS во времени.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "76–81, 95–100"
   },
   {
    "id": "axis",
    "label": "Положение ЭОС",
    "value": "Преимущественно вертикальное направление",
    "explanation": "II/aVF положительные, I меньше, aVL преимущественно отрицательное; точный угол не назначается.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "101–113"
   },
   {
    "id": "p-presence",
    "label": "Зубец P",
    "value": "Небольшие отдельные P",
    "explanation": "Во II они различимы в нескольких последовательных циклах.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "72–75, 92–95"
   },
   {
    "id": "p-shape",
    "label": "Форма P",
    "value": "Выраженная предсердная деформация не доминирует",
    "explanation": "Основная особенность записи относится к желудочковым вольтажам, а не к явно высокому или широкому P.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "74–75, 241–246"
   },
   {
    "id": "qrs-shape",
    "label": "Форма QRS",
    "value": "Глубокие S в V1–V3 и высокие R в V5–V6",
    "explanation": "Сочетание правогрудных S с левогрудными R поддерживает вольтажные признаки левого желудочка.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "76–81, 121"
   },
   {
    "id": "st-shape",
    "label": "Положение и форма ST в II",
    "value": "Без выраженного бокового strain по одному ST",
    "explanation": "Высокие вольтажи здесь не сопровождаются обязательной значительной депрессией ST в левых грудных отведениях.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "82, 121–122"
   },
   {
    "id": "t-polarity",
    "label": "Полярность T в II",
    "value": "T преимущественно положительный во II и левых грудных",
    "explanation": "Изолированный высокий QRS не требует обязательной инверсии T.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "82–86, 122"
   },
   {
    "id": "conclusion",
    "label": "Основные находки",
    "value": "Синусовый ритм с вольтажными признаками гипертрофии ЛЖ",
    "explanation": "Электрокардиографические вольтажи не являются прямым измерением толщины стенки или массы миокарда.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "241–274"
   }
  ]
 },
 "ptb-00534": {
  "recordId": "ptb-00534",
  "status": "trace-reviewed",
  "reviewMethod": "visual-12-lead-and-cycle",
  "recordSha256": "f243be34ddb74131d03adac0da03ca705dd40381bd79307dd614701dc7b53836",
  "signalSha256": "c027b43664cdeef2da51a7cee40a614b3beed1c634fdbb64d7474e38c12adc1e",
  "items": [
   {
    "id": "regularity",
    "label": "Регулярность",
    "value": "Неравные редкие R–R",
    "explanation": "Интервалы заметно колеблются, примерно 1,07–1,41 с; исходный отчёт указывает синусовую аритмию.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "90–92"
   },
   {
    "id": "origin",
    "label": "Источник ритма",
    "value": "Синусовая последовательность",
    "explanation": "Малые P во II видны до каждого узкого желудочкового комплекса.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "92–95, 124–173"
   },
   {
    "id": "rate",
    "label": "ЧСС",
    "value": "В среднем около 51/мин",
    "explanation": "Средняя желудочковая частота учитывает более длинные и короткие циклы.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "90–92"
   },
   {
    "id": "pq",
    "label": "P–Q(R)",
    "value": "Сохраняется последовательность P–QRS",
    "explanation": "Несмотря на колебания R–R, отдельного выпадения QRS после отчётливого P не прослеживается.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "75, 94–100"
   },
   {
    "id": "qrs",
    "label": "Длительность QRS",
    "value": "Преимущественно узкие QRS",
    "explanation": "Сильные вольтажные изменения не сопровождаются постоянной широкой блокадной формой.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "76–81, 95–100"
   },
   {
    "id": "axis",
    "label": "Положение ЭОС",
    "value": "Без грубого фронтального отклонения",
    "explanation": "I и II положительные, aVF малое положительное; ось не является главным диагностическим признаком этого фрагмента.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "101–113"
   },
   {
    "id": "p-presence",
    "label": "Зубец P",
    "value": "Малые P перед QRS",
    "explanation": "В предсердной части присутствует шум; слабую волну сравнивают между соседними циклами.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "72–75, 92–95"
   },
   {
    "id": "p-shape",
    "label": "Форма P",
    "value": "P сходной небольшой формы",
    "explanation": "По этой малой волне не устанавливают отдельный предсердный синдром.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "74–75, 241–246"
   },
   {
    "id": "qrs-shape",
    "label": "Форма QRS",
    "value": "Глубокий S справа и высокие R слева",
    "explanation": "Вольтажная картина согласуется с левожелудочковыми признаками исходного заключения.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "76–81, 121"
   },
   {
    "id": "st-shape",
    "label": "Положение и форма ST в II",
    "value": "Депрессия ST в I/aVL и V3–V6",
    "explanation": "Изменения реполяризации сочетаются с выраженными желудочковыми вольтажами; изолированное ST не различает перегрузку и ишемию.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "82, 121–122"
   },
   {
    "id": "t-polarity",
    "label": "Полярность T в II",
    "value": "T отрицательный в I/aVL и V3–V6",
    "explanation": "Справа в V1–V2 T положительный; распределение инверсии сопоставляют с высоким левогрудным R.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "82–86, 122"
   },
   {
    "id": "conclusion",
    "label": "Основные находки",
    "value": "Редкий синусовый ритм с левожелудочковыми признаками и ST–T",
    "explanation": "Картина допускает вторичные изменения при гипертрофии; наличие или отсутствие сопутствующей ишемии этим фрагментом не доказывается.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "241–274"
   }
  ]
 },
 "ptb-00222": {
  "recordId": "ptb-00222",
  "status": "trace-reviewed",
  "reviewMethod": "visual-12-lead-and-cycle",
  "recordSha256": "8df9a048fb27b2c4d2663040f4fe499cd7f365dcfd8de1a7b9857d773998a451",
  "signalSha256": "cd143494bf133261154b993f4a6dcff7b933efb77d1c4bb2bb641944d4aeb421",
  "items": [
   {
    "id": "regularity",
    "label": "Регулярность",
    "value": "Практически правильный частый ритм",
    "explanation": "R–R меняются приблизительно от0,49 до0,53с; нет отдельных выпавших QRS или ранних широких комплексов.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "90–92"
   },
   {
    "id": "origin",
    "label": "Источник ритма",
    "value": "Синусовая последовательность",
    "explanation": "Положительные P воII иaVF стоят перед каждым из19 QRS; исходный отчёт указывает синусовый ритм.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "92–95, 124–173"
   },
   {
    "id": "rate",
    "label": "ЧСС",
    "value": "В среднем около117/мин",
    "explanation": "Частота рассчитана по собственному желудочковому ряду этой записи. P иT не посчитаны как дополнительные сокращения.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "90–92"
   },
   {
    "id": "pq",
    "label": "P–Q(R)",
    "value": "Сохранена связь P–QRS1:1",
    "explanation": "Между каждой предсердной волной и последующим комплексом сохраняется проведение. Приблизительные границы не являются ключами численного измерительного теста.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "75, 94–100"
   },
   {
    "id": "qrs",
    "label": "Длительность QRS",
    "value": "QRS примерно0,10–0,11с",
    "explanation": "Сопоставлены начало в нескольких отведениях и поздний компонентV1. Эта ширина не исключает неполную блокаду правой ножки и не доказывает гипертрофию сама по себе.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "76–81, 95–100"
   },
   {
    "id": "axis",
    "label": "Положение ЭОС",
    "value": "Правое направление оси",
    "explanation": "aVL преимущественно отрицательное, нижние отведения положительные; I малоамплитудно и содержит помехи. Точный угол по одному малому комплексу не назначен.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "101–113"
   },
   {
    "id": "p-presence",
    "label": "Зубец P",
    "value": "Отдельные P перед19 QRS",
    "explanation": "ВоII иaVF предсердная волна отличается от следующего QRS и предыдущегоT; в шумномI ориентир менее надёжен.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "72–75, 92–95"
   },
   {
    "id": "p-shape",
    "label": "Форма P",
    "value": "Заострённые положительные P в нижних отведениях",
    "explanation": "Предсердная форма сопоставлена с исходной меткой правопредсердных признаков. Она не измеряет размер камеры; мелкие неровности в других каналах не доказывают смену источника.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "74–75, 241–246"
   },
   {
    "id": "qrs-shape",
    "label": "Форма QRS",
    "value": "Поздний положительный компонентV1 и глубокиеS слева",
    "explanation": "Правогрудная форма сопоставлена сS вV5–V6. Исходный отчёт содержит одновременно RVH иIRBBB; эти механизмы не разделены по одной формеrSr′.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "76–81, 121"
   },
   {
    "id": "st-shape",
    "label": "Положение и форма ST в II",
    "value": "Без убедительного согласованного регионарного подъёмаST",
    "explanation": "Уровень сравнивают с ближайшей изолинией. ДрейфV6 особенно ограничивает точные миллиметровые оценки; для левыхS нагляднееV5.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "82, 121–122"
   },
   {
    "id": "t-polarity",
    "label": "Полярность T в II",
    "value": "T отрицательный вV1, положительный в левых грудных",
    "explanation": "Реполяризацию сопоставляют с формойQRS и поздним правым компонентом. Один отрицательный правогруднойT не доказывает самостоятельную ишемию.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "82–86, 122"
   },
   {
    "id": "conclusion",
    "label": "Основные находки",
    "value": "Правожелудочковые признаки с неполной БПНПГ",
    "explanation": "Сочетание правой оси, правогрудной формы и глубоких левыхS соответствует исходным аннотациям. Сопутствующая неполная блокада сохранена явно; анатомическая гипертрофия по этой учебной разметке не доказана.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "241–274"
   }
  ]
 },
 "ptb-06685": {
  "recordId": "ptb-06685",
  "status": "trace-reviewed",
  "reviewMethod": "visual-12-lead-and-cycle",
  "recordSha256": "6e03d581319cbb531ab4a5e018fd14626f5f696066cff4493f7809b5ee7cc8e8",
  "signalSha256": "f78acc856c0dc523adf37eff521a631232751a3eea0e5a9c9ab2c1100b81fd8b",
  "items": [
   {
    "id": "regularity",
    "label": "Регулярность",
    "value": "Практически правильный ритм",
    "explanation": "QRS следуют примерно через 0,75 с без выпадений и ранних широких комплексов.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "90–92"
   },
   {
    "id": "origin",
    "label": "Источник ритма",
    "value": "Синусовая последовательность",
    "explanation": "Перед каждым QRS во II видна положительная предсердная волна.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "92–95, 124–173"
   },
   {
    "id": "rate",
    "label": "ЧСС",
    "value": "Около 80/мин",
    "explanation": "Частоту считают по желудочковому ряду, отличая P от малых QRS во II.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "90–92"
   },
   {
    "id": "pq",
    "label": "P–Q(R)",
    "value": "P проводятся к QRS последовательно",
    "explanation": "В V1 двухфазный P не следует принимать за отдельный дополнительный желудочковый комплекс.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "75, 94–100"
   },
   {
    "id": "qrs",
    "label": "Длительность QRS",
    "value": "Узкие малоамплитудные QRS во II/V1",
    "explanation": "Низкая амплитуда в отдельных отведениях не означает отсутствие желудочкового комплекса.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "76–81, 95–100"
   },
   {
    "id": "axis",
    "label": "Положение ЭОС",
    "value": "Левое направление",
    "explanation": "I/aVL положительные, III/aVF преимущественно отрицательные; II почти равнодвухфазное.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "101–113"
   },
   {
    "id": "p-presence",
    "label": "Зубец P",
    "value": "P хорошо различимы относительно малых QRS во II",
    "explanation": "Регулярная предсердная волна повторяется перед каждым желудочковым ответом.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "72–75, 92–95"
   },
   {
    "id": "p-shape",
    "label": "Форма P",
    "value": "Расширенный P и выраженная отрицательная конечная часть в V1",
    "explanation": "Сочетание согласуется с левопредсердными признаками исходного отчёта; это не прямое измерение размера предсердия.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "74–75, 241–246"
   },
   {
    "id": "qrs-shape",
    "label": "Форма QRS",
    "value": "Малые комплексы справа, рост R к V4–V6",
    "explanation": "Особенно важно не спутать предсердную и желудочковую волну в низковольтажном V1.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "76–81, 121"
   },
   {
    "id": "st-shape",
    "label": "Положение и форма ST в II",
    "value": "Без убедительного согласованного регионарного подъёма ST",
    "explanation": "Дрейф V3 оценивают относительно ближайшего уровня, а не общей горизонтали всего отведения.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "82, 121–122"
   },
   {
    "id": "t-polarity",
    "label": "Полярность T в II",
    "value": "T положительный в I/II и большинстве грудных",
    "explanation": "В нижних отведениях с отрицательным QRS реполяризация малоамплитудная.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "82–86, 122"
   },
   {
    "id": "conclusion",
    "label": "Основные находки",
    "value": "Синусовый ритм, левое направление и левопредсердные признаки",
    "explanation": "ЭКГ указывает на изменение предсердного возбуждения; анатомическое увеличение оценивают отдельно от формы P.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "241–274"
   }
  ]
 },
 "ptb-02952": {
  "recordId": "ptb-02952",
  "status": "trace-reviewed",
  "reviewMethod": "visual-12-lead-and-cycle",
  "recordSha256": "5582f3a3d54e5d507c22d31833dbb4143b6bc73cc8268e4085d11de51a98eee5",
  "signalSha256": "f469e9ab4fd4684620f98e34a23b034febb60f05d28d7be1960f847486bbe637",
  "items": [
   {
    "id": "regularity",
    "label": "Регулярность",
    "value": "Практически правильный частый ритм",
    "explanation": "R–R около 0,59 с, без длинных пауз или непроведённых циклов.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "90–92"
   },
   {
    "id": "origin",
    "label": "Источник ритма",
    "value": "Синусовый ритм",
    "explanation": "Положительные P в нижних отведениях предшествуют узким QRS.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "92–95, 124–173"
   },
   {
    "id": "rate",
    "label": "ЧСС",
    "value": "Около 102/мин",
    "explanation": "Умеренная тахикардия подтверждается последовательными R–R данного фрагмента.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "90–92"
   },
   {
    "id": "pq",
    "label": "P–Q(R)",
    "value": "Сохраняется связь P–QRS 1:1",
    "explanation": "Каждая различимая предсердная волна сопровождается желудочковым комплексом.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "75, 94–100"
   },
   {
    "id": "qrs",
    "label": "Длительность QRS",
    "value": "Преимущественно узкие QRS",
    "explanation": "Выраженной стойкой широкой конечной части не видно.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "76–81, 95–100"
   },
   {
    "id": "axis",
    "label": "Положение ЭОС",
    "value": "Вертикальное или правое направление",
    "explanation": "I почти изоэлектрическое, II/III/aVF положительные, aVL отрицательное; малое I ограничивает точный угол.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "101–113"
   },
   {
    "id": "p-presence",
    "label": "Зубец P",
    "value": "P отчётливы в II/III/aVF",
    "explanation": "Предсердные волны выделяются перед QRS и сохраняют одинаковую последовательность.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "72–75, 92–95"
   },
   {
    "id": "p-shape",
    "label": "Форма P",
    "value": "Заострённые положительные P в нижних отведениях",
    "explanation": "Форма соответствует правопредсердным признакам в исходном отчёте; точную степень увеличения по высоте P не определяют.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "74–75, 241–246"
   },
   {
    "id": "qrs-shape",
    "label": "Форма QRS",
    "value": "Глубокий S справа и положительные R слева",
    "explanation": "Нет отдельной серии широких желудочковых комплексов.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "76–81, 121"
   },
   {
    "id": "st-shape",
    "label": "Положение и форма ST в II",
    "value": "Оценка ST в V6 ограничена выраженным дрейфом",
    "explanation": "Медленные широкие провалы исходного уровня не следует целиком приписывать депрессии ST.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "82, 121–122"
   },
   {
    "id": "t-polarity",
    "label": "Полярность T в II",
    "value": "T преимущественно положительный во II и V2–V5",
    "explanation": "V6 требует сравнения с местной изолинией; отрицательный T, созданный дрейфом, ненадёжен.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "82–86, 122"
   },
   {
    "id": "conclusion",
    "label": "Основные находки",
    "value": "Синусовая тахикардия с правопредсердными ЭКГ-признаками",
    "explanation": "Причину предсердных изменений по форме P не устанавливают; V6 содержит значительную помеху исходного уровня.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "241–274"
   }
  ]
 },
 "ptb-00943": {
  "recordId": "ptb-00943",
  "status": "trace-reviewed",
  "reviewMethod": "visual-12-lead-and-cycle",
  "recordSha256": "26d71ff78ebe0f0a10fcc1b75cad73ca4a2bf2b04407c3269562f9c4cb8f0388",
  "signalSha256": "498a7a04cb76202bcf4cccf783eece0cd23c9e8e7217209cd77f762146f7a6b6",
  "items": [
   {
    "id": "regularity",
    "label": "Регулярность",
    "value": "Практически правильный частый ритм",
    "explanation": "Собственные R–R приблизительно 0,49–0,50с. Отдельных преждевременных широких комплексов в этом окне не видно.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "90–92"
   },
   {
    "id": "origin",
    "label": "Источник ритма",
    "value": "Синусовая последовательность",
    "explanation": "Положительные P во II и aVF предшествуют наблюдаемым последующим QRS. Исходный отчёт указывает синусовую тахикардию.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "92–95, 124–173"
   },
   {
    "id": "rate",
    "label": "ЧСС",
    "value": "В среднем около 121/мин",
    "explanation": "Частота рассчитана по промежуткам между 20 наблюдаемыми QRS. Высокие P не посчитаны как дополнительные желудочковые сокращения.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "90–92"
   },
   {
    "id": "pq",
    "label": "P–Q(R)",
    "value": "P–QRS без убедительного АВ-удлинения",
    "explanation": "У 19 внутренних циклов прослеживается связь P с последующим QRS. Предшествующий P первого комплекса вне окна, а связь последнего P с будущим QRS здесь неизвестна.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "75, 94–100"
   },
   {
    "id": "qrs",
    "label": "Длительность QRS",
    "value": "Узкие QRS, приблизительно 0,09–0,10с",
    "explanation": "Начало и конец сопоставлены по нескольким отведениям. Низкий конечностный вольтаж не означает уширение комплекса или блокаду ножки.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "76–81, 95–100"
   },
   {
    "id": "axis",
    "label": "Положение ЭОС",
    "value": "Точный угол оси здесь не назначен",
    "explanation": "Конечностные QRS малы, поэтому единичная положительная или отрицательная неровность ненадёжна для точного угла. Предсердную форму оценивают отдельно от желудочковой оси.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "101–113"
   },
   {
    "id": "p-presence",
    "label": "Зубец P",
    "value": "Отдельные P различимы между комплексами",
    "explanation": "Предсердные волны особенно заметны во II, III и aVF. Последний P сохранён, но последующий QRS за обработанным концом не дорисован.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "72–75, 92–95"
   },
   {
    "id": "p-shape",
    "label": "Форма P",
    "value": "Высокий и относительно широкий P",
    "explanation": "Высокие нижние P сопоставлены с полной шириной около 0,13–0,15с и конечной отрицательной частью в V1. Исходные метки обоих предсердий поддерживают учебный разбор, но не доказывают их анатомический размер.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "74–75, 241–246"
   },
   {
    "id": "qrs-shape",
    "label": "Форма QRS",
    "value": "Низкий конечностный вольтаж и плохая прогрессия R",
    "explanation": "Переднегрудная форма сопоставлена с исходной аннотацией ASMI. Один этот рисунок не устанавливает давность инфаркта или точную область рубца.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "76–81, 121"
   },
   {
    "id": "st-shape",
    "label": "Положение и форма ST в II",
    "value": "Нет убедительного согласованного острого подъёма ST",
    "explanation": "Сегмент сопоставляют с ближайшей изолинией и соседними отведениями. Дрейф грудных каналов ограничивает точные миллиметровые оценки.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "82, 121–122"
   },
   {
    "id": "t-polarity",
    "label": "Полярность T в II",
    "value": "В грудных отведениях T преимущественно положительный",
    "explanation": "При частом ритме T и следующий P находятся близко: их различают по повторяющейся форме и синхронным отведениям, не считают двумя желудочковыми сокращениями.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "82–86, 122"
   },
   {
    "id": "conclusion",
    "label": "Основные находки",
    "value": "Сочетанные предсердные признаки при синусовой тахикардии",
    "explanation": "Наглядны высокий нижний P и его полная ширина при сравнении с V1. Низкий вольтаж и плохая прогрессия R сохранены явно; сочетание признаков не приравнено к доказанной анатомической гипертрофии или АВ-блокаде.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "241–274"
   }
  ]
 },
 "ptb-00492": {
  "recordId": "ptb-00492",
  "status": "trace-reviewed",
  "reviewMethod": "visual-12-lead-and-cycle",
  "recordSha256": "ba0081541721b6e2e9095469982a6e3ca9d835a56b4e0a0de2c2c95bc17e94fa",
  "signalSha256": "d40ab35d39c19d62878c3d9c6c382c7b0b7abdd23043d1834fe1ced4d4e7fecd",
  "items": [
   {
    "id": "regularity",
    "label": "Регулярность",
    "value": "Практически правильный ритм",
    "explanation": "R–R около 0,78–0,83 с, без длинных пауз или преждевременных широких комплексов.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "90–92"
   },
   {
    "id": "origin",
    "label": "Источник ритма",
    "value": "Синусовый ритм в исходном отчёте",
    "explanation": "Предсердные волны очень малы; по одному малому выступу во II нельзя независимо доказать источник каждого цикла.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "92–95, 124–173"
   },
   {
    "id": "rate",
    "label": "ЧСС",
    "value": "Около 76/мин",
    "explanation": "Желудочковая частота оценена по всей последовательности QRS.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "90–92"
   },
   {
    "id": "pq",
    "label": "P–Q(R)",
    "value": "Численный PR определяется с ограничениями",
    "explanation": "Слабая видимость начала P не позволяет уверенно назначить точное время предсердно-желудочкового проведения.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "75, 94–100"
   },
   {
    "id": "qrs",
    "label": "Длительность QRS",
    "value": "Визуально узкие комплексы",
    "explanation": "Отсутствие R в правых грудных отведениях не означает обязательного расширения QRS.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "76–81, 95–100"
   },
   {
    "id": "axis",
    "label": "Положение ЭОС",
    "value": "Близко к горизонтальному или левому направлению",
    "explanation": "I положительное, III преимущественно отрицательное, aVF небольшое; низкий конечностный вольтаж ограничивает точный угол.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "101–113"
   },
   {
    "id": "p-presence",
    "label": "Зубец P",
    "value": "P малой амплитуды",
    "explanation": "Предсердную волну ищут в нескольких соседних циклах и отведениях.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "72–75, 92–95"
   },
   {
    "id": "p-shape",
    "label": "Форма P",
    "value": "Предсердная форма надёжно не характеризуется",
    "explanation": "Нельзя утверждать нормальную ширину или патологическую двухвершинность по почти неразличимому P.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "74–75, 241–246"
   },
   {
    "id": "qrs-shape",
    "label": "Форма QRS",
    "value": "QS в V2 и очень малый R в V3",
    "explanation": "Нарушена обычная прогрессия начального положительного зубца; в V4–V6 положительная часть выражена лучше.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "76–81, 121"
   },
   {
    "id": "st-shape",
    "label": "Положение и форма ST в II",
    "value": "Без убедительного регионарного подъёма ST",
    "explanation": "Небольшие уровневые изменения оценивают относительно местной изолинии; V5 имеет дрейф.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "82, 121–122"
   },
   {
    "id": "t-polarity",
    "label": "Полярность T в II",
    "value": "T положительный в V2–V6",
    "explanation": "Сохранённый положительный T не устраняет значение QS, но не определяет возраст изменений самостоятельно.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "82–86, 122"
   },
   {
    "id": "conclusion",
    "label": "Основные находки",
    "value": "Переднеперегородочные изменения QRS; исходно предполагается перенесённый инфаркт",
    "explanation": "QS и плохая прогрессия R требуют сопоставления с установкой электродов, прежними ЭКГ и клиническими данными; дату инфаркта этот фрагмент не устанавливает.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "275–309"
   }
  ]
 },
 "ptb-00627": {
  "recordId": "ptb-00627",
  "status": "trace-reviewed",
  "reviewMethod": "visual-12-lead-and-cycle",
  "recordSha256": "6a4a8640202f6a073bf427c567fa953fbd2589703dcac728d4dae6c53c4a40eb",
  "signalSha256": "c719d47e740c27560d71df71d31287bcd46bb7764e8914f9bdb2f44bc5c08e44",
  "items": [
   {
    "id": "regularity",
    "label": "Регулярность",
    "value": "Практически правильные R–R",
    "explanation": "Желудочковые комплексы повторяются примерно через 0,86 с.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "90–92"
   },
   {
    "id": "origin",
    "label": "Источник ритма",
    "value": "Синусовая последовательность",
    "explanation": "Небольшие положительные P во II стоят перед малыми желудочковыми комплексами.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "92–95, 124–173"
   },
   {
    "id": "rate",
    "label": "ЧСС",
    "value": "Около 70/мин",
    "explanation": "Частоту считают по QRS, не по заметным T в грудных отведениях.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "90–92"
   },
   {
    "id": "pq",
    "label": "P–Q(R)",
    "value": "Сохраняется связь P–QRS",
    "explanation": "Признаков периодического выпадения желудочкового ответа на фрагменте нет.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "75, 94–100"
   },
   {
    "id": "qrs",
    "label": "Длительность QRS",
    "value": "Преимущественно узкие комплексы",
    "explanation": "Основная патологическая особенность — начальная отрицательная часть в нижних отведениях.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "76–81, 95–100"
   },
   {
    "id": "axis",
    "label": "Положение ЭОС",
    "value": "Левое направление, изменённое нижними QRS",
    "explanation": "I/aVL положительные, III/aVF преимущественно отрицательные; патологические начальные зубцы влияют на суммарное направление.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "101–113"
   },
   {
    "id": "p-presence",
    "label": "Зубец P",
    "value": "P представлены перед QRS",
    "explanation": "В II волна невысокая, но повторяется в сходном положении.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "72–75, 92–95"
   },
   {
    "id": "p-shape",
    "label": "Форма P",
    "value": "Небольшие положительные P во II",
    "explanation": "Выраженная предсердная деформация не является ведущим признаком записи.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "74–75, 241–246"
   },
   {
    "id": "qrs-shape",
    "label": "Форма QRS",
    "value": "Начальные Q в II/III/aVF, особенно выраженные в III/aVF",
    "explanation": "Изменение начальной части комплекса в соседних нижних отведениях важнее единичного Q в III.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "76–81, 121"
   },
   {
    "id": "st-shape",
    "label": "Положение и форма ST в II",
    "value": "Без выраженного согласованного нижнего подъёма ST",
    "explanation": "Отсутствие подъёма ST не устраняет нижние изменения QRS и T и не датирует их точно.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "82, 121–122"
   },
   {
    "id": "t-polarity",
    "label": "Полярность T в II",
    "value": "T отрицательный в III/aVF, во II малый",
    "explanation": "В грудных отведениях T преимущественно положительные; изменения группируются в нижней области.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "82–86, 122"
   },
   {
    "id": "conclusion",
    "label": "Основные находки",
    "value": "Нижние изменения Q и T; отчёт описывает перенесённый инфаркт",
    "explanation": "По одному десятисекундному фрагменту нельзя установить дату события или доказать активное повреждение миокарда.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "275–309"
   }
  ]
 },
 "ptb-00827": {
  "recordId": "ptb-00827",
  "status": "trace-reviewed",
  "reviewMethod": "visual-12-lead-and-cycle",
  "recordSha256": "79bb9ac23923c35685c5e5ca06ea993d9fce630e854da8a6c1d7ffc490244f1c",
  "signalSha256": "01b6133e73b1c8a6e8d01df6ae32aee45afac08be637c0a40b2b6954e9b6c78b",
  "items": [
   {
    "id": "regularity",
    "label": "Регулярность",
    "value": "Практически правильный ритм",
    "explanation": "R–R около 0,61–0,63 с без выпадений или отдельной широкой эктопии.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "90–92"
   },
   {
    "id": "origin",
    "label": "Источник ритма",
    "value": "Синусовый ритм",
    "explanation": "Перед каждым QRS во II различим положительный P.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "92–95, 124–173"
   },
   {
    "id": "rate",
    "label": "ЧСС",
    "value": "Около 97/мин",
    "explanation": "Частота относится к данному фрагменту записи с изменениями QRS и реполяризации.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "90–92"
   },
   {
    "id": "pq",
    "label": "P–Q(R)",
    "value": "P–QRS следуют последовательно",
    "explanation": "На фоне изменённого ST нельзя терять предшествующий P или отсчитывать PR от конца T.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "75, 94–100"
   },
   {
    "id": "qrs",
    "label": "Длительность QRS",
    "value": "Без стойкой выраженной широкой блокады",
    "explanation": "Начальные отрицательные зубцы оценивают отдельно от общей длительности комплекса.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "76–81, 95–100"
   },
   {
    "id": "axis",
    "label": "Положение ЭОС",
    "value": "Без грубого правого отклонения",
    "explanation": "I и II преимущественно положительные; нижние начальные Q изменяют суммарную форму и ограничивают простую оценку по высоте R.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "101–113"
   },
   {
    "id": "p-presence",
    "label": "Зубец P",
    "value": "Отдельные P сохранены",
    "explanation": "Во II они положительные и повторяются перед желудочковыми комплексами.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "72–75, 92–95"
   },
   {
    "id": "p-shape",
    "label": "Форма P",
    "value": "P сходной формы",
    "explanation": "Нет самостоятельной более частой предсердной серии или исчезновения P на протяжении фрагмента.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "74–75, 241–246"
   },
   {
    "id": "qrs-shape",
    "label": "Форма QRS",
    "value": "Начальные Q в нижних отведениях",
    "explanation": "Q в II/III/aVF оценивают совместно; в грудных отведениях остаётся положительный R.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "76–81, 121"
   },
   {
    "id": "st-shape",
    "label": "Положение и форма ST в II",
    "value": "Нижнебоковые изменения ST",
    "explanation": "В отчёте отмечен подъём в II/III/aVF и V5–V6. На этом фрагменте выраженность неодинакова, а дрейф V6 требует сравнения с местной изолинией.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "82, 121–122"
   },
   {
    "id": "t-polarity",
    "label": "Полярность T в II",
    "value": "Изменённые нижние T и отрицательный T в V6",
    "explanation": "Предсердные волны и дрейф могут изменять вид малых T, поэтому полярность проверяют на нескольких циклах.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "82–86, 122"
   },
   {
    "id": "conclusion",
    "label": "Основные находки",
    "value": "Q и ST–T нижнебоковой группы; отчёт предполагает недавний инфаркт",
    "explanation": "Фрагмент не устанавливает точный возраст изменений или поражённую артерию; заключение требует динамики и клинического подтверждения.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "275–309"
   }
  ]
 },
 "ptb-00613": {
  "recordId": "ptb-00613",
  "status": "trace-reviewed",
  "reviewMethod": "visual-12-lead-and-cycle",
  "recordSha256": "e868642f6dc8f763ad9e90fe506df57e561c1acf006b29f6eb619c48696ac35b",
  "signalSha256": "d34ea3e7d7831fc91d46c946882026728be86ae698281269e60da3660a5f4ccd",
  "items": [
   {
    "id": "regularity",
    "label": "Регулярность",
    "value": "Практически правильный ритм",
    "explanation": "R–R около 0,89 с, без выраженных выпадений или экстрасистол.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "90–92"
   },
   {
    "id": "origin",
    "label": "Источник ритма",
    "value": "Синусовая последовательность",
    "explanation": "Положительный P во II виден до каждого узкого QRS.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "92–95, 124–173"
   },
   {
    "id": "rate",
    "label": "ЧСС",
    "value": "Около 67/мин",
    "explanation": "Частота подтверждается последовательными желудочковыми комплексами за весь отрезок.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "90–92"
   },
   {
    "id": "pq",
    "label": "P–Q(R)",
    "value": "Стабильная связь P–QRS",
    "explanation": "Нет заметного нарастания PR с выпадением или полной независимости предсердий и желудочков.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "75, 94–100"
   },
   {
    "id": "qrs",
    "label": "Длительность QRS",
    "value": "Преимущественно узкие комплексы",
    "explanation": "Изменения реполяризации не сопровождаются устойчивой широкой блокадной формой.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "76–81, 95–100"
   },
   {
    "id": "axis",
    "label": "Положение ЭОС",
    "value": "Близко к горизонтальному направлению",
    "explanation": "I/II положительные, III отрицательное, aVF малоамплитудное.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "101–113"
   },
   {
    "id": "p-presence",
    "label": "Зубец P",
    "value": "P сохранены перед QRS",
    "explanation": "Небольшую предсердную волну во II отличают от шума по повторению в соседних циклах.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "72–75, 92–95"
   },
   {
    "id": "p-shape",
    "label": "Форма P",
    "value": "P небольшие, сходной формы",
    "explanation": "Высокочастотная помеха не позволяет уверенно оценивать мелкие зазубрины как патологию P.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "74–75, 241–246"
   },
   {
    "id": "qrs-shape",
    "label": "Форма QRS",
    "value": "Выраженные R в передних и левых грудных отведениях",
    "explanation": "Изменения ST–T необходимо сопоставлять с общей желудочковой формой и вольтажами.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "76–81, 121"
   },
   {
    "id": "st-shape",
    "label": "Положение и форма ST в II",
    "value": "Депрессия ST в I/II/aVL и V5–V6",
    "explanation": "Смещение повторяется в группе отведений, но не устанавливает само по себе единственную ишемическую причину.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "82, 121–122"
   },
   {
    "id": "t-polarity",
    "label": "Полярность T в II",
    "value": "T низкий во II/V4–V5, отрицательный в I/aVL/V6",
    "explanation": "Боковые изменения T дополняют депрессию ST; шум учитывают при оценке низкоамплитудных волн.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "82–86, 122"
   },
   {
    "id": "conclusion",
    "label": "Основные находки",
    "value": "Боковые изменения ST–T при синусовом ритме",
    "explanation": "Исходный отчёт рассматривает ишемию или перегрузку; выбрать причину только по одной кривой нельзя.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "275–309"
   }
  ]
 },
 "ptb-01175": {
  "recordId": "ptb-01175",
  "status": "trace-reviewed",
  "reviewMethod": "visual-12-lead-and-cycle",
  "recordSha256": "0455cbc445e3d271cad496c1bc00abffa0ffe027b0f0c244bc32dba9e4769359",
  "signalSha256": "d631d760da5605a561ed2aefd824a7df3dc1626307f2b13b8213c4102f797654",
  "items": [
   {
    "id": "regularity",
    "label": "Регулярность",
    "value": "Небольшие колебания R–R",
    "explanation": "Интервалы примерно 0,84–0,93 с, без длинных пауз и ранних широких комплексов.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "90–92"
   },
   {
    "id": "origin",
    "label": "Источник ритма",
    "value": "Синусовый ритм",
    "explanation": "Малые положительные P во II сохраняются перед QRS.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "92–95, 124–173"
   },
   {
    "id": "rate",
    "label": "ЧСС",
    "value": "Около 69/мин",
    "explanation": "Усреднение по всей последовательности учитывает небольшое изменение R–R.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "90–92"
   },
   {
    "id": "pq",
    "label": "P–Q(R)",
    "value": "P–QRS сохраняют последовательную связь",
    "explanation": "Каждая уверенно различимая предсердная волна сопровождается узким желудочковым комплексом.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "75, 94–100"
   },
   {
    "id": "qrs",
    "label": "Длительность QRS",
    "value": "Визуально узкие QRS",
    "explanation": "Нет стойкой деформации полной блокады ножки.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "76–81, 95–100"
   },
   {
    "id": "axis",
    "label": "Положение ЭОС",
    "value": "Без грубого фронтального отклонения",
    "explanation": "I/II/aVF преимущественно положительные, III небольшое.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "101–113"
   },
   {
    "id": "p-presence",
    "label": "Зубец P",
    "value": "Отдельные P сохранены",
    "explanation": "Волны небольшие, но их положение перед QRS повторяется.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "72–75, 92–95"
   },
   {
    "id": "p-shape",
    "label": "Форма P",
    "value": "Небольшие положительные P во II",
    "explanation": "Самостоятельная выраженная предсердная деформация не доминирует.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "74–75, 241–246"
   },
   {
    "id": "qrs-shape",
    "label": "Форма QRS",
    "value": "Грудная прогрессия R/S сохранена",
    "explanation": "В правых отведениях выражен S, в V4–V6 — R; основная особенность относится к ST–T.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "76–81, 121"
   },
   {
    "id": "st-shape",
    "label": "Положение и форма ST в II",
    "value": "Депрессия ST нижней группы и V6",
    "explanation": "Смещение в II/III/aVF и левом боковом отведении сопоставляют с ближайшей изолинией, особенно при её дрейфе.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "82, 121–122"
   },
   {
    "id": "t-polarity",
    "label": "Полярность T в II",
    "value": "T низкий во II/V6 и отрицательный в III/aVF",
    "explanation": "Распределение соответствует нижним реполяризационным изменениям, а не изолированной вариации одного T в III.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "82–86, 122"
   },
   {
    "id": "conclusion",
    "label": "Основные находки",
    "value": "Нижние изменения ST–T, совместимые с ишемией",
    "explanation": "ЭКГ-признаки не устанавливают причину и клиническую остроту без симптомов, динамики и дополнительных данных.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "275–309"
   }
  ]
 },
 "ptb-00941": {
  "recordId": "ptb-00941",
  "status": "trace-reviewed",
  "reviewMethod": "visual-12-lead-and-cycle",
  "recordSha256": "bca34730bcc3008fe959c13946f4469646bbcd58be5bb4236d914254265c48ab",
  "signalSha256": "2aa9e7aedfa692406e5182d6a45a2c92eee3cac8b9f61578a3ec4fbf4b7efe9f",
  "items": [
   {
    "id": "regularity",
    "label": "Регулярность",
    "value": "Практически правильный ритм",
    "explanation": "R–R около 0,72–0,77 с без значительных пауз.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "90–92"
   },
   {
    "id": "origin",
    "label": "Источник ритма",
    "value": "Синусовая последовательность",
    "explanation": "Положительные P во II предшествуют каждому QRS.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "92–95, 124–173"
   },
   {
    "id": "rate",
    "label": "ЧСС",
    "value": "Около 82/мин",
    "explanation": "Расчёт основан на просмотренной желудочковой последовательности.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "90–92"
   },
   {
    "id": "pq",
    "label": "P–Q(R)",
    "value": "Связь P–QRS сохраняется",
    "explanation": "Шум затрудняет точный численный PR, но не скрывает общую предсердно-желудочковую последовательность.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "75, 94–100"
   },
   {
    "id": "qrs",
    "label": "Длительность QRS",
    "value": "Преимущественно узкие комплексы",
    "explanation": "Изменения ST–T не следует автоматически объяснять полной блокадой ножки при узком QRS.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "76–81, 95–100"
   },
   {
    "id": "axis",
    "label": "Положение ЭОС",
    "value": "Без грубого фронтального отклонения",
    "explanation": "I/II/aVF положительные, aVL малоамплитудное.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "101–113"
   },
   {
    "id": "p-presence",
    "label": "Зубец P",
    "value": "Отдельные малые P представлены",
    "explanation": "Они повторяются перед QRS; нерегулярные зазубрины шумной изолинии не заменяют P.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "72–75, 92–95"
   },
   {
    "id": "p-shape",
    "label": "Форма P",
    "value": "P положительные и сходные во II",
    "explanation": "Мелкие изменения контура на фоне шума не доказывают смену предсердного источника.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "74–75, 241–246"
   },
   {
    "id": "qrs-shape",
    "label": "Форма QRS",
    "value": "Положительные R в V3–V6, без утраты всей передней прогрессии",
    "explanation": "Грудные изменения преимущественно затрагивают реполяризацию, а не обязательный QS-паттерн.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "76–81, 121"
   },
   {
    "id": "st-shape",
    "label": "Положение и форма ST в II",
    "value": "Депрессия ST в I/II и V3–V6",
    "explanation": "Изменение повторяется в переднебоковой группе; общий дрейф и высокочастотный шум ограничивают точные миллиметровые оценки.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "82, 121–122"
   },
   {
    "id": "t-polarity",
    "label": "Полярность T в II",
    "value": "T отрицательный в I/aVL и V3–V6",
    "explanation": "Согласованная боковая и передняя инверсия важнее отдельного шумного низкого T во II.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "82–86, 122"
   },
   {
    "id": "conclusion",
    "label": "Основные находки",
    "value": "Переднебоковые изменения ST–T, совместимые с ишемией",
    "explanation": "Реполяризационная картина не доказывает конкретную артерию или инфаркт; её оценивают вместе с клиническими данными и динамикой.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "275–309"
   }
  ]
 },
 "ptb-00765": {
  "recordId": "ptb-00765",
  "status": "trace-reviewed",
  "reviewMethod": "visual-12-lead-and-cycle",
  "recordSha256": "d750c2833eeae87d50ee0fb5e472afbb7d01d3b9663ad981a28bd785f6488fa3",
  "signalSha256": "edeeedbca4334b21bf6312b118d271f18693bbc6f334bd7f2b4efe1181569d3b",
  "items": [
   {
    "id": "regularity",
    "label": "Регулярность",
    "value": "Практически правильный редкий ритм",
    "explanation": "R–R около 1,15–1,25 с без выпадений отдельных желудочковых комплексов.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "90–92"
   },
   {
    "id": "origin",
    "label": "Источник ритма",
    "value": "Синусовый ритм",
    "explanation": "Небольшие положительные P во II стоят перед QRS.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "92–95, 124–173"
   },
   {
    "id": "rate",
    "label": "ЧСС",
    "value": "Около 50/мин",
    "explanation": "Фрагмент демонстрирует брадикардию; отрицательные грудные T не являются дополнительными сокращениями.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "90–92"
   },
   {
    "id": "pq",
    "label": "P–Q(R)",
    "value": "Повторяющаяся связь P–QRS",
    "explanation": "Все различимые P сопровождаются узкими комплексами; полной АВ-диссоциации не видно.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "75, 94–100"
   },
   {
    "id": "qrs",
    "label": "Длительность QRS",
    "value": "Преимущественно узкие QRS",
    "explanation": "Устойчивая широкая блокадная форма не объясняет грудную инверсию T.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "76–81, 95–100"
   },
   {
    "id": "axis",
    "label": "Положение ЭОС",
    "value": "Без грубого фронтального отклонения",
    "explanation": "I/II/aVF положительные, III малое; точный угол на шумном низковольтажном участке не задаётся.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "101–113"
   },
   {
    "id": "p-presence",
    "label": "Зубец P",
    "value": "Отдельные P представлены",
    "explanation": "Предсердная волна небольшая и повторяется в сходном положении перед QRS.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "72–75, 92–95"
   },
   {
    "id": "p-shape",
    "label": "Форма P",
    "value": "P во II положительные, без ведущей выраженной деформации",
    "explanation": "Шум ограничивает оценку мелких зазубрин и точной ширины.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "74–75, 241–246"
   },
   {
    "id": "qrs-shape",
    "label": "Форма QRS",
    "value": "Сохранены положительные R в передних грудных отведениях",
    "explanation": "Отрицательный T не сопровождается обязательной утратой R или появлением QS.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "76–81, 121"
   },
   {
    "id": "st-shape",
    "label": "Положение и форма ST в II",
    "value": "Без убедительного согласованного переднего подъёма ST",
    "explanation": "Основное видимое изменение — полярность T; дрейф V4–V6 нельзя целиком относить к сегменту ST.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "82, 121–122"
   },
   {
    "id": "t-polarity",
    "label": "Полярность T в II",
    "value": "T отрицательный в V2–V5, низкий в I/aVL/V6",
    "explanation": "Передняя инверсия сохраняется в нескольких циклах; полярность V5 требует учёта заметного дрейфа.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "82–86, 122"
   },
   {
    "id": "conclusion",
    "label": "Основные находки",
    "value": "Синусовая брадикардия с передними изменениями T",
    "explanation": "Код повреждения в исходной базе не доказывает остроту, гистологический слой или инфаркт только по инверсии T.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "275–309"
   }
  ]
 },
 "ptb-00912": {
  "recordId": "ptb-00912",
  "status": "trace-reviewed",
  "reviewMethod": "visual-12-lead-and-cycle",
  "recordSha256": "4650643729e3c9e60d0fabd1a8aad7849da6f154b4a2eab17599660437c46260",
  "signalSha256": "1b99eaa2b3f4a6c47a9e69723f1091338ed084d5b0281b83cec7285e73948802",
  "items": [
   {
    "id": "regularity",
    "label": "Регулярность",
    "value": "Практически правильный ритм",
    "explanation": "R–R около 0,91 с, без значительных выпадений или преждевременных широких комплексов.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "90–92"
   },
   {
    "id": "origin",
    "label": "Источник ритма",
    "value": "Синусовая последовательность",
    "explanation": "Небольшие P во II различимы до каждого QRS.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "92–95, 124–173"
   },
   {
    "id": "rate",
    "label": "ЧСС",
    "value": "Около 66/мин",
    "explanation": "Желудочковая частота рассчитана по всему просмотренному ряду комплексов.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "90–92"
   },
   {
    "id": "pq",
    "label": "P–Q(R)",
    "value": "Последовательная связь P–QRS",
    "explanation": "Высокочастотный шум ограничивает точность начала P и численного PR.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "75, 94–100"
   },
   {
    "id": "qrs",
    "label": "Длительность QRS",
    "value": "Без выраженной стойкой широкой блокады",
    "explanation": "Небольшие зазубрины правогрудного комплекса не заменяют измерение его общей длительности.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "76–81, 95–100"
   },
   {
    "id": "axis",
    "label": "Положение ЭОС",
    "value": "Близко к горизонтальному направлению",
    "explanation": "I/II положительные, III преимущественно отрицательное, aVF малое.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "101–113"
   },
   {
    "id": "p-presence",
    "label": "Зубец P",
    "value": "Малые P сохранены",
    "explanation": "Волны сравнивают в нескольких циклах, отделяя от неровной шумной изолинии.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "72–75, 92–95"
   },
   {
    "id": "p-shape",
    "label": "Форма P",
    "value": "Точная мелкая форма P ограничена шумом",
    "explanation": "По отдельным высокочастотным выступам нельзя диагностировать деформацию предсердной волны.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "74–75, 241–246"
   },
   {
    "id": "qrs-shape",
    "label": "Форма QRS",
    "value": "R присутствует в V2–V4, справа есть малые зазубрины",
    "explanation": "Передняя инверсия T здесь не равна обязательному QS-паттерну или полной блокаде ножки.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "76–81, 121"
   },
   {
    "id": "st-shape",
    "label": "Положение и форма ST в II",
    "value": "Небольшой передний подъём ST с изменёнными T",
    "explanation": "В V2–V4 изменения оценивают относительно ближайшего исходного уровня; сама метка базы не заменяет критерии и динамику ST.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "82, 121–122"
   },
   {
    "id": "t-polarity",
    "label": "Полярность T в II",
    "value": "T отрицательный в V2–V4",
    "explanation": "В левых грудных T преимущественно положительный; инверсия имеет переднее распределение.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "82–86, 122"
   },
   {
    "id": "conclusion",
    "label": "Основные находки",
    "value": "Передние изменения ST–T при синусовом ритме",
    "explanation": "Этот фрагмент не устанавливает давность повреждения, гистологический слой или острый инфаркт с подъёмом ST без дополнительного подтверждения.",
    "source": "murashko",
    "recordSource": "ptb-xl",
    "pages": "275–309"
   }
  ]
 }
};
