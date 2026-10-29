# Анатомическая модель сердца

Геометрия: **Z-Anatomy**, на основе **BodyParts3D, © The Database Center for Life Science (DBCLS), Japan**.

- Z-Anatomy: https://www.z-anatomy.com/
- BodyParts3D: https://dbarchive.biosciencedbc.jp/en/bodyparts3d/
- Адаптация и конверсия в GLB: Anatria3D, https://github.com/Nurkan1/Anatria-3D
- Исходный файл: `public/anatomy/cardiovascular_male.glb`, коммит `6320bd64df8db2fcfed358a27c85d1fcc1c5913c`.
- Лицензия геометрии и производных геометрических данных: **Creative Commons Attribution-ShareAlike 4.0 International**, https://creativecommons.org/licenses/by-sa/4.0/
- BodyParts3D в цепочке атрибуции Z-Anatomy: CC BY-SA 2.1 Japan, https://creativecommons.org/licenses/by-sa/2.1/jp/

Изменения в ЭКГ · Практика: извлечены 30 структур сердца (четыре камеры, крупные и коронарные сосуды, сосочковые мышцы); декодирован Draco; применены исходные преобразования GLB, единое центрирование и масштаб; назначены учебные цвета и признаки камер; данные переупакованы в бинарные буферы. Для плавного силуэта крупных сосудов применено одно подразделение Loop; их продолжения за пределами поля сердца скрыты при отображении. Исходная форма камер сохранена. Неполный набор из девяти неподвижных створочных объектов атласа исключён из отображения: вместо него отдельно построен полный учебный клапанный аппарат с тонкими мембранами, хордами и целевыми формами открытия/смыкания. Места прикрепления АВ-створок привязаны к совпадающим границам предсердий и желудочков исходной сетки; форма и механика реконструкции остаются учебным приближением. Контрольные суммы, список структур, исключённые объекты и координатные преобразования сохранены в `anatomy.json`; источник контуров АВ-колец — в `valve-landmarks.js`. Изменённые и производные геометрические данные распространяются под CC BY-SA 4.0. Лицензия не означает одобрение проекта авторами атласа.

Анимация механики и схема распространения импульса добавлены в учебных целях. Они не являются измеренной механикой или инвазивной картой возбуждения пациента. Модель BioDigital из Справочника MSD использовалась как визуальный референс; её файлы не копировались и не распространяются.

Дополнительные производные элементы: узкие полосы стенки соединяют исходные границы предсердий и желудочков, сохраняя открытые АВ-отверстия; метод и размеры зазоров записаны в anatomy.json. Недостающая передняя сосочковая мышца левого желудочка представлена отдельной учебной реконструкцией с основанием на исходном эндокарде. Она не считается измеренной структурой атласа. Для триангуляции поверхности среза используется Mapbox Earcut 3.0.2 (ISC); полный текст лицензии — EARCUT-LICENSE.txt.

Ориентация и габариты учебных полулунных клапанов уточнены по областям трёх исходных створок каждого клапана. Исходные объекты сохраняются только в виде пространственных метаданных sourceLeafletRegions/sourceValveFrames; оценка локальной системы координат и новые формы створок записаны отдельно в semilunar-landmarks.js. Это производная учебная реконструкция, а не точная сегментация линий прикрепления.

При открытии полулунные створки сохраняют высоту кармана между низкой дугой прикрепления и свободным краем у уровня комиссур; отверстие имеет учебную трёхлопастную форму. Пропорции заданы в нормализованных координатах атласа. Они не воспроизводят измерения давления, деформации или конкретного пациента. Общие сведения о механике: [Sacks и Yoganathan](https://pmc.ncbi.nlm.nih.gov/articles/PMC2440402/); экспериментальное описание формы отверстия: [Lansac и соавторы](https://pmc.ncbi.nlm.nih.gov/articles/PMC6562079/), исследование на овцах, без переноса его численных параметров на человека.

Для обработки пересекающихся контуров стенки и полости на срезе используется polygon-clipping 0.15.7 (Mike Fogel и соавторы), MIT: https://github.com/mfogel/polygon-clipping. Локальная копия не обращается к внешним серверам; лицензия — POLYGON-CLIPPING-LICENSE.txt. Поверхности исходных камер дополнены интерполированными точками на границах для совпадения разбиения соседних граней; исходные вершины не перемещены. Оценочные соединения между зарегистрированными соседними частями стенки отдельно записаны в anatomy.json.

Дистальные продолжения левой и правой лёгочных артерий укорочены для учебного вида сердца: сохранены проксимальные исходные поверхности, открытый просвет и геометрия ветвления. Граница отображения задана расстоянием по исходной поверхности от проксимального края; параметры и число граней записаны в vesselTrims. Это отображаемые срезы, а не утверждение об анатомической длине сосудов; толщина их стенки не восстановлена.

### Derived teaching tissue scenarios (2026-10-24)
Runtime source-space wall sampling and optional bounded concentric LV thickening are educational transformations of the licensed source, not patient segmentation or clinically measured hypertrophy. Tissue colours depict an explicitly chosen instructional region; they do not reproduce actual gross tissue colour or infer lesion boundaries/viability from ECG. Original anatomy buffers remain available unchanged. The lining shader distinguishes candidate inward source surfaces but does not reconstruct microscopic endocardium or absent trabeculae. Regional pathological contractility remains unfinished.

Regional tissue scenarios additionally use simplified educational passive/active motion blending. Chosen local suppression and extent are not measured strain, perfusion, viability or infarct electrophysiology. The atlas and the source-conduction geometry retain their existing provenance. HRA alternate-source GLBs and imported static valves are isolated research inputs under work/, not a replacement runtime asset or a new animated clinical model.

