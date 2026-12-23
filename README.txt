MAX STYLE — файлы для PWA / Android

1. Загрузите manifest.webmanifest в корень репозитория GitHub
   (рядом с index.html).
2. Загрузите папку icons целиком в корень репозитория.
3. Откройте index.html на GitHub и добавьте эту строку ВНУТРИ <head>:
   <link rel="manifest" href="./manifest.webmanifest">
4. Нажмите Commit changes.
5. Подождите публикации GitHub Pages, затем снова проверьте сайт в PWABuilder.

Не удаляйте существующие строки в index.html. Просто добавьте строку link рядом
с другими тегами внутри <head>.
