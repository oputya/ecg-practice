# Иллюстрация проводящей системы

Создано встроенным imagegen. Рабочая копия: `dist/assets/conduction-heart-illustrated.png`. Третий вариант выбран после просьбы пользователя убрать чрезмерный реализм. Проводящие пути и анимация в изображение не запечены: ими управляет `conduction-view.js`.

Сравнены шесть доступных изображений: Ganong (разрез и расположение узлов), Tortora/учебный слайд (направления возбуждения), Pharmacy180 (отношение к клапанам), IMAIOS (ход по перегородке), OpenStax (разветвления Пуркинье), Netter Images (правая и левая стороны). Локальные референсы находятся в `../outputs/conduction-references` относительно репозитория. Изображения референсов не входят в сайт; создана самостоятельная иллюстрация.

Референсы:
- https://doctorlib.org/physiology/ganong-review-medical-physiology/34.html
- https://www.slideserve.com/temima/conduction-system-of-the-heart-4
- https://www.pharmacy180.com/article/functions-of-the-heart-3620/
- https://www.imaios.com/en/e-anatomy/thorax/heart
- https://openstax.org/books/anatomy-and-physiology-2e/pages/19-2-cardiac-muscle-and-electrical-activity
- https://www.netterimages.com/conduction-system-of-the-heart-labeled-mulroney-general-anatomy-frank-h-netter-21371.html

Анатомия сверена с NHLBI и OpenStax. Промежуточные времена распространения внутри сердца иллюстративны; точные моменты P/QRS берутся из генератора конкретной записи.

## Финальный промпт (встроенный режим)

Edit this image into a MUCH LESS REALISTIC, clearly illustrated heart. Keep the exact silhouette, chamber openings, great vessels, valves and septum positions. Re-render as polished editorial medical illustration / soft vector art with 2.5D depth: smooth flat shapes with broad soft gradients, restrained thin edges, rounded clean geometry. ZERO photographic surface texture, zero wrinkles, zero pores, zero flesh realism, zero shiny metal. Remove every tiny surface detail. Heart's internal chambers should be smooth matte graphic forms; valves are elegant simplified curved leaflets with only 2–3 stylized chordae each. Keep anatomically plausible four-chamber cutaway, thick LV wall on viewer-right, RA on viewer-left. Palette: dark graphite background exactly #171c20, muted blue-gray heart surfaces, understated pale rose #ff9791 at cut rims, cream #DED5A2 valves, small pale Tiffany #73DBE2 highlights. Looks like a premium scientific app illustration, not a photo or medical dissection. This is a decisive medium change from 3D rendering to clean illustrated art. Still rich and beautiful in form. Do not add text, labels, conduction lines, dots, arrows, UI, watermark. Preserve original subject geometry for interactive overlay.

