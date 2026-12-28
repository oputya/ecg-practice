"""Build the histology bank from the project's agreed inventory and clean images."""

import argparse
from collections import defaultdict
import json
from pathlib import Path
import re

from PIL import Image, ImageOps


SITE = Path(__file__).resolve().parents[1]
SECTIONS = ("general", "circulation", "nervous", "digestive", "other-systems", "development")
PRIMARY_FIELDS = {2: "6", 15: "62", 25: "P25", 29: "171", 55: "295", 64: "339", 65: "343"}
EXTRA_FIELDS = {2: ("7",), 15: ("P15",)}
REPLACEMENT_PAIR_FIELDS = {46: "249"}
PAIR_FIELD_LABELS = {
    (4, "Y04"): "Мезотелий",
    (15, "P15"): "Красный костный мозг, мазок",
    (25, "P25"): "Периферические безмиелиновые нервные волокна",
}

# Two structures from other preparations for each question. Keep these separate
# from the exam key so normal structures need not be inferred from absent labels.
DISTRACTORS = """
1;Адипоцит;Клетка серозного ацинуса
2;Гепатоцит;Фолликул щитовидной железы
3;Островок Лангерганса;Дуоденальная железа
4;Многослойный ороговевающий эпителий;Уротелий
5;Роговой слой эпидермиса;Переходный эпителий
6;Кишечная ворсинка;Слизистая пищевода
7;Уротелий;Однослойный призматический эпителий
8;Уротелий;Кишечные крипты
9;Остеон;Семенной каналец
10;Столбик хондроцитов;Центральный канал остеона
11;Группа хондроцитов;Мышечное волокно миокарда
12;Центральный канал остеона;Гиалиновый хрящ
13;Ядросодержащий эритроцит;Ядросодержащий тромбоцит
14;Безъядерный эритроцит;Костномозговой синус
15;Лимфоидная долька тимуса;Фолликул щитовидной железы
16;Центральный канал остеона;Сухожильный пучок
17;Остеон;Поперечнополосатое мышечное волокно
18;Надхрящница;Группа хондроцитов
19;Надхрящница;Долька тимуса
20;Сухожильный пучок;Эластический хрящ
21;Вставочный диск миокарда;Волокно Пуркинье
22;Миелиновое нервное волокно;Сухожильный пучок
23;Кишечная крипта;Слуховой рецептор улитки
24;Вставочный диск миокарда;Хондроцит в лакуне
25;Пучок скелетных мышечных волокон;Остеон
26;Проводящий кардиомиоцит;Канал остеона
27;Остеон;Нейрон спинномозгового узла
28;Хондроцит в лакуне;Мышечный пучок миокарда
29;Дуоденальная железа;Крипта миндалины
30;Почечный клубочек;Островок Лангерганса
31;Миелиновое нервное волокно;Волокно Пуркинье
32;Гиалиновый хрящ;Миелиновое нервное волокно
33;Долька тимуса;Слизистая крипта миндалины
34;Красная пульпа;Тельце Гассаля
35;Тельце Гассаля;Печёночная долька
36;Фолликул с коллоидом;Островок Лангерганса
37;Красная пульпа;Фолликул щитовидной железы
38;Аденогипофиз;Паращитовидная железа
39;Сетчатая зона коры надпочечника;Фолликул с коллоидом
40;Слой клеток Пуркинье;Передняя срединная щель спинного мозга
41;Слой клеток Пуркинье;Пирамидный слой коры полушарий
42;Слой клеток Пуркинье;Передняя срединная щель спинного мозга
43;Пирамидный слой коры полушарий;Передняя срединная щель спинного мозга
44;Спиральный орган;Барабанная лестница
45;Пигментный эпителий сетчатки;Склера
46;Нитевидный сосочек;Крипта миндалины
47;Листовидный сосочек;Зубной сосочек
48;Кишечная ворсинка;Серозный ацинус слюнной железы
49;Листовидный сосочек языка;Крипта миндалины
50;Красная пульпа;Тельце Гассаля
51;Островок Лангерганса;Почечный клубочек
52;Островок Лангерганса;Желудочная ямка
53;Кишечная ворсинка;Пилорическая ямка
54;Кишечная ворсинка;Дуоденальная железа
55;Кишечная ворсинка;Дуоденальная железа
56;Кишечная ворсинка;Дуоденальная железа
57;Желудочная ямка;Пилорическая железа
58;Желудочная ямка;Дуоденальная железа
59;Кишечная ворсинка;Дуоденальная железа
60;Почечная пирамида;Островок Лангерганса
61;Печёночная долька;Желудочная ямка
62;Печёночная долька;Альвеола лёгкого
63;Почечный клубочек;Кишечная ворсинка
64;Жёлтое тело;Эндометрий
65;Жёлтое тело;Фолликул яичника
66;Извитой семенной каналец;Мозговое вещество яичника
67;Фолликул яичника;Извитой семенной каналец
68;Миометрий;Извитой семенной каналец
69;Островок Лангерганса;Желудочная ямка
70;Альвеола лёгкого;Кишечная ворсинка
71;Кишечная крипта;Почечный клубочек
72;Кишечная ворсинка;Извитой семенной каналец
73;Кишечная ворсинка;Почечный клубочек
74;Лимфоидный фолликул;Фолликул с коллоидом
"""

METHODS = (
    "Гематоксилин и эозин", "Импрегнация солями серебра", "Орсеин", "Азан",
    "Судан III", "Судан чёрный", "Импрегнация осмиевой кислотой",
    "ШИК-реакция", "Азур II и эозин", "Толуидиновый синий по Нисслю",
)


def load(path):
    return json.loads(path.read_text(encoding="utf-8-sig"))


def section_plan(project):
    content = (project / "ПРОЕКТ.md").read_text(encoding="utf-8")
    rows = re.findall(r"^\| ([^|]+) \| (\d[\d–, ]*) \| (\d+) \|$", content, re.M)
    if len(rows) != len(SECTIONS):
        raise ValueError("Section table in ПРОЕКТ.md must contain six sections")
    sections = []
    for key, (title, spans, count) in zip(SECTIONS, rows):
        numbers = []
        for span in spans.split(", "):
            endpoints = [int(value) for value in span.split("–")]
            numbers.extend(range(endpoints[0], endpoints[-1] + 1))
        if len(numbers) != int(count):
            raise ValueError(f"{title}: count differs from the list")
        sections.append(dict(id=key, title=title, numbers=numbers))
    if sorted(n for section in sections for n in section["numbers"]) != list(range(1, 75)):
        raise ValueError("Each preparation must be assigned to exactly one section")
    return sections


def preparation_label(number, label):
    if number not in (1, 13, 14):
        label = re.sub(
            r"\s+(?:человека|кролика|коровы|собаки|крысы|теленка|быка|"
            r"лягушки|свиньи|лошади|кошки|мыши|щенка|млекопитающего|цыпленка)"
            r"(?=\s|$|[,.])", "", label, flags=re.I,
        )
    return label[0].upper() + label[1:]


def stain_label(label):
    label = re.sub(r"\s+по подписи(?: PDF)?$", "", label, flags=re.I)
    aliases = {
        "суданом iii": "Судан III",
        "суданом чёрным": "Судан чёрный",
        "конго красным": "Конго красный",
        "г-э": "Гематоксилин и эозин",
        "без окраски": "Без окраски",
        "азур ii эозином": "Азур II и эозин",
        "пикрофуксином и г": "Пикрофуксин и гематоксилин",
        "тионином и пикрофуксином по шморлю": "Тионин и пикрофуксин по Шморлю",
        "толуидиновым синим по нисслю": "Толуидиновый синий по Нисслю",
    }
    return aliases.get(label.lower(), label[:1].upper() + label[1:])


def choices(labels):
    return [dict(id=str(index), label=label) for index, label in enumerate(labels, 1)]


def build(project):
    photos = project / "03 — Фотографии"
    sections = section_plan(project)
    section_by_number = {n: section for section in sections for n in section["numbers"]}
    exam = load(photos / "Экзамен.json")
    reference = {row["номер"]: row for row in load(photos / "Структуры 74.json")}
    pilot = load(project / "04 — Пилот.json")
    decoys = {int(n): (first, second)
              for n, first, second in (line.split(";") for line in DISTRACTORS.strip().splitlines())}
    fields = {}
    for filename in ("Реестр фото.json", "ЯГМУ.json", "PDF — поля.json"):
        for row in load(photos / filename):
            if not isinstance(row["номер"], int):
                continue
            fields[row["номер"], str(row["снимок"])] = row

    asset_dir = SITE / "dist/assets/subject-tests/histology"
    asset_dir.mkdir(parents=True, exist_ok=True)
    media = {}

    def field_photo(number, frame_id):
        key = number, frame_id
        if key not in media:
            row = fields[key]
            source = photos / row.get("файл", row.get("кадр", ""))
            crop = row["область"] if "ZIF" in row else None
            filename = f"field-{len(media) + 1:03}.webp"
            with Image.open(source) as incoming:
                clean = ImageOps.exif_transpose(incoming).convert("RGB")
                if crop and crop != [0, 0, *clean.size]:
                    if not (0 <= crop[0] < crop[2] <= clean.width and 0 <= crop[1] < crop[3] <= clean.height):
                        raise ValueError(f"Invalid frame bounds for {key}: {crop} in {clean.size}")
                    clean = clean.crop(crop)
                clean.thumbnail((1450, 1450), Image.Resampling.LANCZOS)
                clean.save(asset_dir / filename, "WEBP", quality=89, method=5)
            media[key] = "./assets/subject-tests/histology/" + filename
        return media[key]

    def base(number, frame, kind, suffix=""):
        source = fields[number, frame]
        return dict(
            id=f"hist-{number:02}-{kind}{suffix}",
            format=kind,
            specimen=number,
            section=section_by_number[number]["id"],
            image="",
            imageAlt="Микрофотография гистологического препарата",
            source=dict(frame=frame, page=reference[number]["страница"],
                        collection=source.get("права", "Локальная коллекция")),
        )

    marked_groups = defaultdict(list)
    for row in load(photos / "Метки.json"):
        if row["статус"] != "Отобрано":
            continue
        key = row["номер"], str(row["снимок"])
        field = fields[key]
        if "ZIF" in field:
            left, top, right, bottom = field["область"]
            if not (left <= row["x"] < right and top <= row["y"] < bottom):
                continue
        marked_groups[key].append(row["структура"])
    pilot_structures = {row["номер"]: row for row in pilot["задания"] if row["тип"] == "структура"}
    labels = {n: preparation_label(n, row["препарат"]) for n, row in reference.items()}
    questions = []
    for prep in exam:
        number = prep["номер"]
        frame = REPLACEMENT_PAIR_FIELDS.get(number, PRIMARY_FIELDS.get(number, str(prep["тип_1"])))
        label = labels[number]
        peers = sorted((n for n in section_by_number[number]["numbers"] if n != number),
                       key=lambda n: (abs(number - n), n))
        for i, current in enumerate((frame, *EXTRA_FIELDS.get(number, ()))):
            field_label = PAIR_FIELD_LABELS.get((number, current), label)
            method = stain_label(fields[number, current]["окраска"])
            if not method or "неизвест" in method.lower():
                raise ValueError(f"Unknown stain for {number}: {current}")
            alternatives = [name for name in METHODS if name.casefold() != method.casefold()]
            other_method = alternatives[(number + i) % len(alternatives)]
            paired = [
                f"{field_label} · {method}",
                f"{field_label} · {other_method}",
                f"{labels[peers[0]]} · {method}",
                f"{labels[peers[1]]} · {other_method}",
            ]
            questions.append(dict(base(number, current, "pair", f"-{i + 1}"),
                                  type="image", multiple=False,
                                  text="Какой это препарат и чем он окрашен?",
                                  options=choices(paired), correct=["1"],
                                  explanation=f"{field_label}. Метод для этого кадра: {method}."))

        used_keys = set()
        if number in pilot_structures:
            selected = pilot_structures[number]
            expected = selected["ответ"]
            options = selected["варианты"]
            questions.append(dict(base(number, selected["снимок"], "structure", "-pilot"),
                                  type="image", multiple=len(expected) > 1, text=selected["вопрос"],
                                  options=choices(options),
                                  correct=[str(i) for i, option in enumerate(options, 1) if option in expected],
                                  explanation=selected.get("объяснение", "") or ", ".join(expected) + "."))
            used_keys.add(selected["снимок"])
        for (n, current), structures in marked_groups.items():
            if n != number or current in used_keys:
                continue
            expected = list(dict.fromkeys(structures))
            if len(expected) > 3 or set(expected) & set(decoys[number]):
                raise ValueError(f"Invalid structure options for {number}: {current}")
            questions.append(dict(base(number, current, "structure", f"-{current.lower()}"),
                                  type="image", multiple=len(expected) > 1,
                                  text="Какие из перечисленных структур видны на этом фото?",
                                  options=choices(expected + list(decoys[number])),
                                  correct=[str(i) for i in range(1, len(expected) + 1)],
                                  explanation=f"{label}. " + ", ".join(expected) + "."))

    # Allocate new replacement photos last to keep existing asset URLs stable.
    def replacement_photo(question):
        return question["source"]["frame"] == REPLACEMENT_PAIR_FIELDS.get(question["specimen"])

    for question in sorted(questions, key=replacement_photo):
        question["image"] = field_photo(question["specimen"], question["source"]["frame"])

    output = dict(schemaVersion=1, sections=sections, questions=questions,
                  reference=[dict(specimen=n, title=row["препарат"], page=row["страница"],
                                  structures=row["структуры"])
                             for n, row in sorted(reference.items())])
    target = SITE / "dist/data/subject-tests/histology.json"
    target.write_text(json.dumps(output, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    cover = SITE / "dist" / media[44, "243"].removeprefix("./")
    with Image.open(cover) as image:
        ImageOps.fit(image, (640, 250)).save(SITE / "dist/assets/subject-histology.webp", quality=86)
    print(f"{len(questions)} questions, {len(media)} clean photos, "
          f"{sum(len(row['structures']) for row in output['reference'])} reference entries")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("project", type=Path)
    build(parser.parse_args().project.resolve())
