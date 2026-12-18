// h4ckCodePlug — cross-platform codeplug editor for DMR radios
// Copyright (C) 2026 Chris Cruz (h4ckd4d)
// SPDX-License-Identifier: GPL-3.0-or-later

/**
 * App translations. Each entry lists the text in this order:
 * en, pt, es, fr, de, it, ru, zh, ja.
 * To add a language: append it to LANGS and add one column to every entry.
 * Missing entries fall back to English.
 */
export const LANGS = [
  ["en", "English"],
  ["pt", "Português"],
  ["es", "Español"],
  ["fr", "Français"],
  ["de", "Deutsch"],
  ["it", "Italiano"],
  ["ru", "Русский"],
  ["zh", "中文"],
  ["ja", "日本語"],
] as const;
export type Lang = (typeof LANGS)[number][0];

type Row = [string, string, string, string, string, string, string, string, string];

const D: Record<string, Row> = {
  // Shell and navigation
  by: ["by Chris Cruz (h4ckd4d)", "por Chris Cruz (h4ckd4d)", "por Chris Cruz (h4ckd4d)", "par Chris Cruz (h4ckd4d)", "von Chris Cruz (h4ckd4d)", "di Chris Cruz (h4ckd4d)", "автор Chris Cruz (h4ckd4d)", "作者 Chris Cruz (h4ckd4d)", "作者 Chris Cruz (h4ckd4d)"],
  channels: ["Channels", "Canais", "Canales", "Canaux", "Kanäle", "Canali", "Каналы", "信道", "チャンネル"],
  zones: ["Zones", "Zonas", "Zonas", "Zones", "Zonen", "Zone", "Зоны", "区域", "ゾーン"],
  contacts: ["Contacts", "Contatos", "Contactos", "Contacts", "Kontakte", "Contatti", "Контакты", "联系人", "連絡先"],
  rx_groups: ["RX groups", "Grupos RX", "Grupos RX", "Groupes RX", "RX-Gruppen", "Gruppi RX", "Группы RX", "接收组", "受信グループ"],
  settings: ["Settings", "Configurações", "Ajustes", "Réglages", "Einstellungen", "Impostazioni", "Настройки", "设置", "設定"],
  radio_cable: ["Radio & cable", "Rádio e cabo", "Radio y cable", "Radio et câble", "Funkgerät & Kabel", "Radio e cavo", "Рация и кабель", "电台与数据线", "無線機とケーブル"],
  about: ["About", "Sobre", "Acerca de", "À propos", "Über", "Informazioni", "О программе", "关于", "情報"],
  radio: ["Radio", "Rádio", "Radio", "Radio", "Funkgerät", "Radio", "Рация", "电台", "無線機"],
  generic: ["(generic)", "(genérico)", "(genérico)", "(générique)", "(generisch)", "(generico)", "(общий)", "（通用）", "（汎用）"],
  read_radio: ["Read from radio", "Ler do rádio", "Leer de la radio", "Lire la radio", "Vom Funkgerät lesen", "Leggi dalla radio", "Считать с рации", "从电台读取", "無線機から読み込む"],
  write_radio: ["Write to radio", "Gravar no rádio", "Escribir en la radio", "Écrire dans la radio", "Ins Funkgerät schreiben", "Scrivi sulla radio", "Записать в рацию", "写入电台", "無線機に書き込む"],
  language: ["Language", "Idioma", "Idioma", "Langue", "Sprache", "Lingua", "Язык", "语言", "言語"],
  donate: ["Support the project", "Apoie o projeto", "Apoya el proyecto", "Soutenir le projet", "Projekt unterstützen", "Sostieni il progetto", "Поддержать проект", "支持本项目", "プロジェクトを支援"],
  new: ["New", "Novo", "Nuevo", "Nouveau", "Neu", "Nuovo", "Новый", "新建", "新規"],
  open: ["Open", "Abrir", "Abrir", "Ouvrir", "Öffnen", "Apri", "Открыть", "打开", "開く"],
  save: ["Save", "Salvar", "Guardar", "Enregistrer", "Speichern", "Salva", "Сохранить", "保存", "保存"],
  save_as: ["Save as", "Salvar como", "Guardar como", "Enregistrer sous", "Speichern unter", "Salva come", "Сохранить как", "另存为", "名前を付けて保存"],
  undo: ["Undo", "Desfazer", "Deshacer", "Annuler", "Rückgängig", "Annulla", "Отменить", "撤销", "元に戻す"],
  redo: ["Redo", "Refazer", "Rehacer", "Rétablir", "Wiederholen", "Ripeti", "Повторить", "重做", "やり直す"],
  import: ["Import", "Importar", "Importar", "Importer", "Importieren", "Importa", "Импорт", "导入", "インポート"],
  export: ["Export", "Exportar", "Exportar", "Exporter", "Exportieren", "Esporta", "Экспорт", "导出", "エクスポート"],
  menu_chirp_in: ["CHIRP CSV (Baofeng, BTECH...)", "CSV do CHIRP (Baofeng, BTECH...)", "CSV de CHIRP (Baofeng, BTECH...)", "CSV CHIRP (Baofeng, BTECH...)", "CHIRP-CSV (Baofeng, BTECH...)", "CSV di CHIRP (Baofeng, BTECH...)", "CSV из CHIRP (Baofeng, BTECH...)", "CHIRP CSV（宝锋、BTECH...）", "CHIRP CSV（Baofeng、BTECH...）"],
  menu_csv_in: ["Channel CSV (h4ckCodePlug)", "CSV de canais (h4ckCodePlug)", "CSV de canales (h4ckCodePlug)", "CSV des canaux (h4ckCodePlug)", "Kanal-CSV (h4ckCodePlug)", "CSV dei canali (h4ckCodePlug)", "CSV каналов (h4ckCodePlug)", "信道 CSV（h4ckCodePlug）", "チャンネル CSV（h4ckCodePlug）"],
  menu_online: ["Contacts from RadioID / BrandMeister", "Contatos do RadioID / BrandMeister", "Contactos de RadioID / BrandMeister", "Contacts RadioID / BrandMeister", "Kontakte von RadioID / BrandMeister", "Contatti da RadioID / BrandMeister", "Контакты из RadioID / BrandMeister", "来自 RadioID / BrandMeister 的联系人", "RadioID / BrandMeister の連絡先"],
  menu_chirp_out: ["CHIRP CSV", "CSV do CHIRP", "CSV de CHIRP", "CSV CHIRP", "CHIRP-CSV", "CSV di CHIRP", "CSV для CHIRP", "CHIRP CSV", "CHIRP CSV"],
  menu_csv_out: ["Channel CSV (Excel)", "CSV de canais (Excel)", "CSV de canales (Excel)", "CSV des canaux (Excel)", "Kanal-CSV (Excel)", "CSV dei canali (Excel)", "CSV каналов (Excel)", "信道 CSV（Excel）", "チャンネル CSV（Excel）"],
  ready: ["Ready", "Pronto", "Listo", "Prêt", "Bereit", "Pronto", "Готово", "就绪", "準備完了"],
  no_file: ["no file", "sem arquivo", "sin archivo", "aucun fichier", "keine Datei", "nessun file", "нет файла", "无文件", "ファイルなし"],
  issues: ["{0} error(s), {1} warning(s)", "{0} erro(s), {1} aviso(s)", "{0} error(es), {1} aviso(s)", "{0} erreur(s), {1} avertissement(s)", "{0} Fehler, {1} Warnung(en)", "{0} errore/i, {1} avviso/i", "Ошибок: {0}, предупреждений: {1}", "{0} 个错误，{1} 个警告", "エラー {0} 件、警告 {1} 件"],
  discard: ["Discard unsaved changes?", "Descartar as alterações não salvas?", "¿Descartar los cambios sin guardar?", "Abandonner les modifications non enregistrées ?", "Ungespeicherte Änderungen verwerfen?", "Scartare le modifiche non salvate?", "Отменить несохранённые изменения?", "放弃未保存的更改？", "保存されていない変更を破棄しますか？"],
  new_codeplug: ["New codeplug", "Novo codeplug", "Nuevo codeplug", "Nouveau codeplug", "Neuer Codeplug", "Nuovo codeplug", "Новый кодплаг", "新建码表", "新しいコードプラグ"],
  opened: ["Opened: {0}", "Aberto: {0}", "Abierto: {0}", "Ouvert : {0}", "Geöffnet: {0}", "Aperto: {0}", "Открыто: {0}", "已打开：{0}", "開きました: {0}"],
  opened_bin: ["Radio read opened: {0} (use Save to create a .yaml)", "Leitura do rádio aberta: {0} (use Salvar para gerar o .yaml)", "Lectura de la radio abierta: {0} (usa Guardar para crear el .yaml)", "Lecture radio ouverte : {0} (Enregistrer pour créer le .yaml)", "Funkgeräte-Auslesung geöffnet: {0} (Speichern erzeugt die .yaml)", "Lettura radio aperta: {0} (usa Salva per creare il .yaml)", "Открыто чтение рации: {0} (Сохраните, чтобы создать .yaml)", "已打开电台读取文件：{0}（保存以生成 .yaml）", "無線機の読み込みを開きました: {0}（保存で .yaml を作成）"],
  saved: ["Saved: {0}", "Salvo: {0}", "Guardado: {0}", "Enregistré : {0}", "Gespeichert: {0}", "Salvato: {0}", "Сохранено: {0}", "已保存：{0}", "保存しました: {0}"],
  ch_imported: ["{0} channels imported", "{0} canais importados", "{0} canales importados", "{0} canaux importés", "{0} Kanäle importiert", "{0} canali importati", "Импортировано каналов: {0}", "已导入 {0} 个信道", "{0} チャンネルをインポートしました"],
  ch_exported: ["Channels exported", "Canais exportados", "Canales exportados", "Canaux exportés", "Kanäle exportiert", "Canali esportati", "Каналы экспортированы", "信道已导出", "チャンネルをエクスポートしました"],
  chirp_replace: ["Replace the {0} current channels? (Cancel = add at the end)", "Substituir os {0} canais atuais? (Cancelar = adicionar no fim)", "¿Reemplazar los {0} canales actuales? (Cancelar = añadir al final)", "Remplacer les {0} canaux actuels ? (Annuler = ajouter à la fin)", "Die {0} vorhandenen Kanäle ersetzen? (Abbrechen = am Ende anhängen)", "Sostituire i {0} canali attuali? (Annulla = aggiungi in fondo)", "Заменить текущие каналы ({0})? (Отмена = добавить в конец)", "替换当前 {0} 个信道？（取消 = 追加到末尾）", "現在の {0} チャンネルを置き換えますか？（キャンセル = 末尾に追加）"],
  chirp_imported: ["{0} channels imported from CHIRP", "{0} canais importados do CHIRP", "{0} canales importados de CHIRP", "{0} canaux importés depuis CHIRP", "{0} Kanäle aus CHIRP importiert", "{0} canali importati da CHIRP", "Импортировано из CHIRP: {0}", "已从 CHIRP 导入 {0} 个信道", "CHIRP から {0} チャンネルをインポートしました"],
  chirp_exported: ["{0} channels exported in CHIRP format", "{0} canais exportados no formato do CHIRP", "{0} canales exportados en formato CHIRP", "{0} canaux exportés au format CHIRP", "{0} Kanäle im CHIRP-Format exportiert", "{0} canali esportati in formato CHIRP", "Экспортировано в формате CHIRP: {0}", "已按 CHIRP 格式导出 {0} 个信道", "{0} チャンネルを CHIRP 形式でエクスポートしました"],
  radio_loaded: ["Radio read: {0} channels, {1} zones, {2} contacts. Backup at {3}", "Rádio lido: {0} canais, {1} zonas, {2} contatos. Backup em {3}", "Radio leída: {0} canales, {1} zonas, {2} contactos. Copia en {3}", "Radio lue : {0} canaux, {1} zones, {2} contacts. Sauvegarde : {3}", "Funkgerät gelesen: {0} Kanäle, {1} Zonen, {2} Kontakte. Backup: {3}", "Radio letta: {0} canali, {1} zone, {2} contatti. Backup in {3}", "Рация считана: каналов {0}, зон {1}, контактов {2}. Резервная копия: {3}", "已读取电台：{0} 个信道，{1} 个区域，{2} 个联系人。备份：{3}", "読み込み完了: {0} チャンネル、{1} ゾーン、{2} 連絡先。バックアップ: {3}"],
  // Support status
  st_planned: ["planned", "planejado", "planificado", "prévu", "geplant", "previsto", "планируется", "计划中", "予定"],
  st_in_progress: ["in development", "em desenvolvimento", "en desarrollo", "en développement", "in Entwicklung", "in sviluppo", "в разработке", "开发中", "開発中"],
  st_supported: ["read & write", "lê e grava", "lee y escribe", "lecture et écriture", "Lesen & Schreiben", "lettura e scrittura", "чтение и запись", "读写", "読み書き"],
  st_read_only: ["read by cable", "leitura pelo cabo", "lectura por cable", "lecture par câble", "Lesen per Kabel", "lettura via cavo", "чтение по кабелю", "数据线读取", "ケーブルで読み込み"],
  st_chirp_csv: ["via CHIRP (CSV)", "via CHIRP (CSV)", "vía CHIRP (CSV)", "via CHIRP (CSV)", "über CHIRP (CSV)", "tramite CHIRP (CSV)", "через CHIRP (CSV)", "通过 CHIRP（CSV）", "CHIRP 経由（CSV）"],
  // Channels
  channel: ["Channel", "Canal", "Canal", "Canal", "Kanal", "Canale", "Канал", "信道", "チャンネル"],
  filter_channels: ["Filter by name or frequency", "Filtrar por nome ou frequência", "Filtrar por nombre o frecuencia", "Filtrer par nom ou fréquence", "Nach Name oder Frequenz filtern", "Filtra per nome o frequenza", "Фильтр по имени или частоте", "按名称或频率筛选", "名前または周波数で絞り込み"],
  dig_analog: ["{0} digital · {1} analog", "{0} digitais · {1} analógicos", "{0} digitales · {1} analógicos", "{0} numériques · {1} analogiques", "{0} digital · {1} analog", "{0} digitali · {1} analogici", "цифровых {0} · аналоговых {1}", "{0} 数字 · {1} 模拟", "デジタル {0} · アナログ {1}"],
  name: ["Name", "Nome", "Nombre", "Nom", "Name", "Nome", "Имя", "名称", "名前"],
  mode: ["Mode", "Modo", "Modo", "Mode", "Modus", "Modo", "Режим", "模式", "モード"],
  power: ["Power", "Potência", "Potencia", "Puissance", "Leistung", "Potenza", "Мощность", "功率", "出力"],
  tx_contact: ["TX contact", "Contato TX", "Contacto TX", "Contact TX", "TX-Kontakt", "Contatto TX", "Контакт TX", "发射联系人", "送信連絡先"],
  rx_group: ["RX group", "Grupo RX", "Grupo RX", "Groupe RX", "RX-Gruppe", "Gruppo RX", "Группа RX", "接收组", "受信グループ"],
  bandwidth: ["Bandwidth", "Banda", "Ancho de banda", "Largeur de bande", "Bandbreite", "Larghezza di banda", "Полоса", "带宽", "帯域幅"],
  rx_tone: ["RX tone", "Tom RX", "Tono RX", "Tonalité RX", "RX-Ton", "Tono RX", "Тон RX", "接收亚音", "受信トーン"],
  tx_tone: ["TX tone", "Tom TX", "Tono TX", "Tonalité TX", "TX-Ton", "Tono TX", "Тон TX", "发射亚音", "送信トーン"],
  scan: ["Scan", "Scan", "Escaneo", "Scan", "Scan", "Scansione", "Скан", "扫描", "スキャン"],
  rx_only: ["RX only", "Só RX", "Solo RX", "RX seul", "Nur RX", "Solo RX", "Только RX", "仅接收", "受信のみ"],
  digital_dmr: ["Digital (DMR)", "Digital (DMR)", "Digital (DMR)", "Numérique (DMR)", "Digital (DMR)", "Digitale (DMR)", "Цифровой (DMR)", "数字（DMR）", "デジタル（DMR）"],
  analog_fm: ["Analog (FM)", "Analógico (FM)", "Analógico (FM)", "Analogique (FM)", "Analog (FM)", "Analogico (FM)", "Аналоговый (FM)", "模拟（FM）", "アナログ（FM）"],
  analog: ["Analog", "Analógico", "Analógico", "Analogique", "Analog", "Analogico", "Аналог", "模拟", "アナログ"],
  digital: ["Digital", "Digital", "Digital", "Numérique", "Digital", "Digitale", "Цифра", "数字", "デジタル"],
  low: ["Low", "Baixa", "Baja", "Basse", "Niedrig", "Bassa", "Низкая", "低", "低"],
  mid: ["Mid", "Média", "Media", "Moyenne", "Mittel", "Media", "Средняя", "中", "中"],
  high: ["High", "Alta", "Alta", "Haute", "Hoch", "Alta", "Высокая", "高", "高"],
  move_up: ["Move up", "Subir", "Subir", "Monter", "Nach oben", "Sposta su", "Вверх", "上移", "上へ"],
  move_down: ["Move down", "Descer", "Bajar", "Descendre", "Nach unten", "Sposta giù", "Вниз", "下移", "下へ"],
  duplicate: ["Duplicate", "Duplicar", "Duplicar", "Dupliquer", "Duplizieren", "Duplica", "Дублировать", "复制", "複製"],
  delete: ["Delete", "Excluir", "Eliminar", "Supprimer", "Löschen", "Elimina", "Удалить", "删除", "削除"],
  no_channels: ["No channels yet.", "Nenhum canal ainda.", "Todavía no hay canales.", "Aucun canal pour l'instant.", "Noch keine Kanäle.", "Ancora nessun canale.", "Каналов пока нет.", "还没有信道。", "まだチャンネルがありません。"],
  no_channels_hint: ["Read the radio by cable, open a file, import from CHIRP or click \"Channel\".", "Leia o rádio pelo cabo, abra um arquivo, importe do CHIRP ou clique em \"Canal\".", "Lee la radio por cable, abre un archivo, importa de CHIRP o pulsa \"Canal\".", "Lisez la radio par câble, ouvrez un fichier, importez depuis CHIRP ou cliquez sur « Canal ».", "Funkgerät per Kabel lesen, Datei öffnen, aus CHIRP importieren oder auf „Kanal“ klicken.", "Leggi la radio via cavo, apri un file, importa da CHIRP o clicca \"Canale\".", "Считайте рацию по кабелю, откройте файл, импортируйте из CHIRP или нажмите «Канал».", "用数据线读取电台、打开文件、从 CHIRP 导入，或点击“信道”。", "ケーブルで無線機を読み込むか、ファイルを開くか、CHIRP からインポートするか、「チャンネル」をクリックします。"],
  tone_hint: ["CTCSS (67.0) or DCS (D023N)", "CTCSS (67.0) ou DCS (D023N)", "CTCSS (67.0) o DCS (D023N)", "CTCSS (67.0) ou DCS (D023N)", "CTCSS (67.0) oder DCS (D023N)", "CTCSS (67.0) o DCS (D023N)", "CTCSS (67.0) или DCS (D023N)", "CTCSS（67.0）或 DCS（D023N）", "CTCSS（67.0）または DCS（D023N）"],
  // Zones
  zone: ["Zone", "Zona", "Zona", "Zone", "Zone", "Zona", "Зона", "区域", "ゾーン"],
  delete_zone: ["Delete zone", "Excluir zona", "Eliminar zona", "Supprimer la zone", "Zone löschen", "Elimina zona", "Удалить зону", "删除区域", "ゾーンを削除"],
  in_zone: ["In zone", "Na zona", "En la zona", "Dans la zone", "In der Zone", "Nella zona", "В зоне", "区域内", "ゾーン内"],
  available: ["Available", "Disponíveis", "Disponibles", "Disponibles", "Verfügbar", "Disponibili", "Доступные", "可用", "利用可能"],
  no_zones: ["Create a zone to group channels.", "Crie uma zona para agrupar canais.", "Crea una zona para agrupar canales.", "Créez une zone pour regrouper des canaux.", "Lege eine Zone an, um Kanäle zu gruppieren.", "Crea una zona per raggruppare i canali.", "Создайте зону, чтобы сгруппировать каналы.", "创建区域以对信道分组。", "ゾーンを作成してチャンネルをまとめます。"],
  // Contacts
  contact: ["Contact", "Contato", "Contacto", "Contact", "Kontakt", "Contatto", "Контакт", "联系人", "連絡先"],
  bm_talkgroups: ["BrandMeister talkgroups", "Talkgroups BrandMeister", "Talkgroups de BrandMeister", "Talkgroups BrandMeister", "BrandMeister-Talkgroups", "Talkgroup BrandMeister", "Разговорные группы BrandMeister", "BrandMeister 通话组", "BrandMeister トークグループ"],
  filter_contacts: ["Filter by name or ID", "Filtrar por nome ou ID", "Filtrar por nombre o ID", "Filtrer par nom ou ID", "Nach Name oder ID filtern", "Filtra per nome o ID", "Фильтр по имени или ID", "按名称或 ID 筛选", "名前または ID で絞り込み"],
  dmr_id: ["DMR ID", "ID DMR", "ID DMR", "ID DMR", "DMR-ID", "ID DMR", "DMR ID", "DMR ID", "DMR ID"],
  type: ["Type", "Tipo", "Tipo", "Type", "Typ", "Tipo", "Тип", "类型", "種類"],
  group_call: ["Group", "Grupo", "Grupo", "Groupe", "Gruppe", "Gruppo", "Группа", "组呼", "グループ"],
  private_call: ["Private", "Privado", "Privado", "Privé", "Privat", "Privato", "Личный", "个呼", "個別"],
  all_call: ["All call", "Todos", "Todos", "Appel général", "Alle", "Tutti", "Всем", "全呼", "全体"],
  contacts_added: ["{0} contact(s) added", "{0} contato(s) adicionados", "{0} contacto(s) añadidos", "{0} contact(s) ajouté(s)", "{0} Kontakt(e) hinzugefügt", "{0} contatto/i aggiunti", "Добавлено контактов: {0}", "已添加 {0} 个联系人", "{0} 件の連絡先を追加しました"],
  // RadioID
  rid_title: ["Import contacts from RadioID.net", "Importar contatos do RadioID.net", "Importar contactos de RadioID.net", "Importer des contacts depuis RadioID.net", "Kontakte von RadioID.net importieren", "Importa contatti da RadioID.net", "Импорт контактов из RadioID.net", "从 RadioID.net 导入联系人", "RadioID.net から連絡先をインポート"],
  rid_query: ["Callsign or ID (e.g. PY1ABC)", "Indicativo ou ID (ex.: PY1ABC)", "Indicativo o ID (ej.: EA1ABC)", "Indicatif ou ID (ex. F4ABC)", "Rufzeichen oder ID (z. B. DL1ABC)", "Nominativo o ID (es. IK1ABC)", "Позывной или ID (напр. R1ABC)", "呼号或 ID（如 BG1ABC）", "コールサインまたは ID（例: JA1ABC）"],
  search: ["Search", "Buscar", "Buscar", "Rechercher", "Suchen", "Cerca", "Найти", "搜索", "検索"],
  searching: ["Searching...", "Buscando...", "Buscando...", "Recherche...", "Suche...", "Ricerca...", "Поиск...", "搜索中...", "検索中..."],
  rid_country: ["Country in English (e.g. Brazil)", "País em inglês (ex.: Brazil)", "País en inglés (ej.: Spain)", "Pays en anglais (ex. France)", "Land auf Englisch (z. B. Germany)", "Paese in inglese (es. Italy)", "Страна по-английски (напр. Russia)", "英文国家名（如 China）", "英語の国名（例: Japan）"],
  rid_default_country: ["United States", "Brazil", "Spain", "France", "Germany", "Italy", "Russia", "China", "Japan"],
  rid_download: ["Download whole country", "Baixar país inteiro", "Descargar todo el país", "Télécharger tout le pays", "Ganzes Land laden", "Scarica tutto il paese", "Загрузить всю страну", "下载整个国家", "国全体をダウンロード"],
  downloading: ["Downloading...", "Baixando...", "Descargando...", "Téléchargement...", "Lade...", "Download...", "Загрузка...", "下载中...", "ダウンロード中..."],
  rid_state: ["Filter by state or city", "Filtrar por estado ou cidade", "Filtrar por provincia o ciudad", "Filtrer par région ou ville", "Nach Bundesland oder Stadt filtern", "Filtra per regione o città", "Фильтр по региону или городу", "按省份或城市筛选", "都道府県・市区町村で絞り込み"],
  n_of_m: ["{0} of {1}", "{0} de {1}", "{0} de {1}", "{0} sur {1}", "{0} von {1}", "{0} di {1}", "{0} из {1}", "{0} / {1}", "{1} 件中 {0} 件"],
  id: ["ID", "ID", "ID", "ID", "ID", "ID", "ID", "ID", "ID"],
  callsign: ["Callsign", "Indicativo", "Indicativo", "Indicatif", "Rufzeichen", "Nominativo", "Позывной", "呼号", "コールサイン"],
  city_state: ["City/State", "Cidade/Estado", "Ciudad/Provincia", "Ville/Région", "Stadt/Land", "Città/Regione", "Город/Регион", "城市/省份", "市/都道府県"],
  showing_300: ["Showing 300 of {0}. All of them will be added.", "Mostrando 300 de {0}. Todos serão adicionados.", "Mostrando 300 de {0}. Se añadirán todos.", "Affichage de 300 sur {0}. Tous seront ajoutés.", "300 von {0} angezeigt. Alle werden hinzugefügt.", "Mostrati 300 di {0}. Verranno aggiunti tutti.", "Показано 300 из {0}. Будут добавлены все.", "显示 {0} 个中的 300 个，全部都会添加。", "{0} 件中 300 件を表示。すべて追加されます。"],
  limit_note: ["Note: radios have a contact limit (the GD-88 holds about 10,000 in the digital contact list).", "Atenção: rádios têm limite de contatos (o GD-88 aceita cerca de 10.000 na lista comum).", "Atención: las radios tienen un límite de contactos (la GD-88 admite unos 10.000).", "Attention : les radios ont une limite de contacts (la GD-88 en accepte environ 10 000).", "Hinweis: Funkgeräte haben ein Kontaktlimit (das GD-88 fasst etwa 10.000).", "Attenzione: le radio hanno un limite di contatti (la GD-88 ne accetta circa 10.000).", "Внимание: у раций есть лимит контактов (GD-88 вмещает около 10 000).", "注意：电台有联系人上限（GD-88 约 10,000 个）。", "注意: 無線機には連絡先の上限があります（GD-88 は約 10,000 件）。"],
  add_private: ["Add {0} as private contacts", "Adicionar {0} como contatos privados", "Añadir {0} como contactos privados", "Ajouter {0} en contacts privés", "{0} als private Kontakte hinzufügen", "Aggiungi {0} come contatti privati", "Добавить {0} как личные контакты", "添加 {0} 个为个呼联系人", "{0} 件を個別連絡先として追加"],
  // BrandMeister
  bm_title: ["BrandMeister talkgroups", "Talkgroups da BrandMeister", "Talkgroups de BrandMeister", "Talkgroups BrandMeister", "BrandMeister-Talkgroups", "Talkgroup BrandMeister", "Разговорные группы BrandMeister", "BrandMeister 通话组", "BrandMeister トークグループ"],
  bm_prefix: ["Starts with (e.g. 310 = USA, 724 = Brazil)", "Começa com (724 = Brasil)", "Empieza por (214 = España)", "Commence par (208 = France)", "Beginnt mit (262 = Deutschland)", "Inizia con (222 = Italia)", "Начинается с (250 = Россия)", "开头为（460 = 中国）", "先頭番号（440 = 日本）"],
  bm_default_prefix: ["310", "724", "214", "208", "262", "222", "250", "460", "440"],
  add_tgs: ["Add {0} talkgroup(s)", "Adicionar {0} talkgroup(s)", "Añadir {0} talkgroup(s)", "Ajouter {0} talkgroup(s)", "{0} Talkgroup(s) hinzufügen", "Aggiungi {0} talkgroup", "Добавить группы: {0}", "添加 {0} 个通话组", "{0} 件のトークグループを追加"],
  // RX groups
  group: ["Group", "Grupo", "Grupo", "Groupe", "Gruppe", "Gruppo", "Группа", "组", "グループ"],
  delete_group: ["Delete group", "Excluir grupo", "Eliminar grupo", "Supprimer le groupe", "Gruppe löschen", "Elimina gruppo", "Удалить группу", "删除组", "グループを削除"],
  n_contacts: ["{0} contact(s)", "{0} contato(s)", "{0} contacto(s)", "{0} contact(s)", "{0} Kontakt(e)", "{0} contatto/i", "контактов: {0}", "{0} 个联系人", "{0} 件の連絡先"],
  // Settings
  identification: ["Identification", "Identificação", "Identificación", "Identification", "Kennung", "Identificazione", "Идентификация", "身份", "識別"],
  radio_name: ["Radio name / callsign", "Nome do rádio / indicativo", "Nombre de la radio / indicativo", "Nom de la radio / indicatif", "Gerätename / Rufzeichen", "Nome radio / nominativo", "Имя рации / позывной", "电台名称 / 呼号", "無線機名 / コールサイン"],
  your_dmr_id: ["Your DMR ID", "Seu ID DMR", "Tu ID DMR", "Votre ID DMR", "Deine DMR-ID", "Il tuo ID DMR", "Ваш DMR ID", "你的 DMR ID", "あなたの DMR ID"],
  lookup_radioid: ["Look up on RadioID", "Buscar no RadioID", "Buscar en RadioID", "Chercher sur RadioID", "Bei RadioID suchen", "Cerca su RadioID", "Найти в RadioID", "在 RadioID 查询", "RadioID で検索"],
  no_id_found: ["No ID found on RadioID for {0}", "Nenhum ID encontrado no RadioID para {0}", "No se encontró ningún ID en RadioID para {0}", "Aucun ID trouvé sur RadioID pour {0}", "Keine ID bei RadioID für {0} gefunden", "Nessun ID trovato su RadioID per {0}", "ID для {0} в RadioID не найден", "RadioID 中未找到 {0} 的 ID", "RadioID に {0} の ID が見つかりません"],
  boot_screen: ["Boot screen", "Tela inicial", "Pantalla de inicio", "Écran de démarrage", "Startbildschirm", "Schermata iniziale", "Экран приветствия", "开机画面", "起動画面"],
  line: ["Line {0}", "Linha {0}", "Línea {0}", "Ligne {0}", "Zeile {0}", "Riga {0}", "Строка {0}", "第 {0} 行", "{0} 行目"],
  // Radio tab
  prog_cable: ["Programming cable", "Cabo de programação", "Cable de programación", "Câble de programmation", "Programmierkabel", "Cavo di programmazione", "Кабель программирования", "写频线", "プログラミングケーブル"],
  port: ["Port", "Porta", "Puerto", "Port", "Anschluss", "Porta", "Порт", "端口", "ポート"],
  refresh: ["Refresh", "Atualizar", "Actualizar", "Actualiser", "Aktualisieren", "Aggiorna", "Обновить", "刷新", "更新"],
  pick_radio: ["Choose the radio in the sidebar", "Escolha o rádio na barra lateral", "Elige la radio en la barra lateral", "Choisissez la radio dans la barre latérale", "Funkgerät in der Seitenleiste wählen", "Scegli la radio nella barra laterale", "Выберите рацию на боковой панели", "在侧边栏选择电台", "サイドバーで無線機を選んでください"],
  cant_read: ["This model can't be read by cable yet", "Este modelo ainda não é lido pelo cabo", "Este modelo aún no se lee por cable", "Ce modèle ne peut pas encore être lu par câble", "Dieses Modell kann noch nicht per Kabel gelesen werden", "Questo modello non si legge ancora via cavo", "Эту модель пока нельзя считать по кабелю", "该型号暂不支持数据线读取", "この機種はまだケーブルで読み込めません"],
  in_dev: ["In development", "Em desenvolvimento", "En desarrollo", "En développement", "In Entwicklung", "In sviluppo", "В разработке", "开发中", "開発中"],
  read_note: ["Reading does not change anything in the radio. The app saves a .bin backup and opens channels, zones and contacts for editing. Keep the radio on, on a normal channel (not in the menu), with the cable fully plugged in.", "A leitura não altera nada no rádio. O app salva um backup .bin e abre canais, zonas e contatos para edição. Deixe o rádio ligado, num canal normal (fora do menu), com o cabo bem encaixado.", "La lectura no cambia nada en la radio. La app guarda una copia .bin y abre canales, zonas y contactos para editar. Deja la radio encendida, en un canal normal (fuera del menú), con el cable bien conectado.", "La lecture ne modifie rien dans la radio. L'app enregistre une sauvegarde .bin et ouvre canaux, zones et contacts. Laissez la radio allumée, sur un canal normal (hors menu), câble bien branché.", "Das Lesen verändert nichts im Funkgerät. Die App speichert ein .bin-Backup und öffnet Kanäle, Zonen und Kontakte zum Bearbeiten. Gerät eingeschaltet lassen, auf einem normalen Kanal (nicht im Menü), Kabel fest eingesteckt.", "La lettura non modifica nulla nella radio. L'app salva un backup .bin e apre canali, zone e contatti. Tieni la radio accesa, su un canale normale (fuori dal menu), con il cavo ben inserito.", "Чтение ничего не меняет в рации. Программа сохраняет резервную копию .bin и открывает каналы, зоны и контакты. Рация должна быть включена, на обычном канале (не в меню), кабель вставлен до конца.", "读取不会改动电台。程序会保存 .bin 备份，并打开信道、区域和联系人供编辑。请保持电台开机、处于普通信道（不在菜单中），数据线插紧。", "読み込みで無線機の内容は変わりません。.bin バックアップを保存し、チャンネル・ゾーン・連絡先を編集用に開きます。無線機の電源を入れ、通常のチャンネル（メニュー外）でケーブルをしっかり差してください。"],
  read_done: ["Read complete: {0} blocks ({1} KB) saved to {2}", "Leitura concluída: {0} blocos ({1} KB) salvos em {2}", "Lectura completa: {0} bloques ({1} KB) guardados en {2}", "Lecture terminée : {0} blocs ({1} Ko) enregistrés dans {2}", "Lesen fertig: {0} Blöcke ({1} KB) gespeichert in {2}", "Lettura completata: {0} blocchi ({1} KB) salvati in {2}", "Чтение завершено: {0} блоков ({1} КБ) сохранено в {2}", "读取完成：{0} 块（{1} KB）已保存到 {2}", "読み込み完了: {0} ブロック（{1} KB）を {2} に保存"],
  model: ["Model", "Modelo", "Modelo", "Modèle", "Modell", "Modello", "Модель", "型号", "機種"],
  serial: ["Serial", "Série", "Serie", "Série", "Seriennr.", "Seriale", "Серийный №", "序列号", "シリアル"],
  use_chirp: ["{0}: use CHIRP", "{0}: use o CHIRP", "{0}: usa CHIRP", "{0} : utilisez CHIRP", "{0}: CHIRP verwenden", "{0}: usa CHIRP", "{0}: используйте CHIRP", "{0}：请使用 CHIRP", "{0}: CHIRP を使ってください"],
  chirp_help: ["This radio is programmed with CHIRP (chirpmyradio.com). Read the radio in CHIRP, use File > Export > CSV, then Import > CHIRP CSV here. To write, use Export > CHIRP CSV here and import it in CHIRP.", "Este rádio é programado pelo CHIRP (chirpmyradio.com). Leia o rádio no CHIRP, use Arquivo > Exportar > CSV e depois Importar > CSV do CHIRP aqui. Para gravar, use Exportar > CSV do CHIRP aqui e importe no CHIRP.", "Esta radio se programa con CHIRP (chirpmyradio.com). Lee la radio en CHIRP, usa Archivo > Exportar > CSV y luego Importar > CSV de CHIRP aquí. Para escribir, usa Exportar > CSV de CHIRP aquí e impórtalo en CHIRP.", "Cette radio se programme avec CHIRP (chirpmyradio.com). Lisez la radio dans CHIRP, Fichier > Exporter > CSV, puis Importer > CSV CHIRP ici. Pour écrire, Exporter > CSV CHIRP ici et importez-le dans CHIRP.", "Dieses Gerät wird mit CHIRP (chirpmyradio.com) programmiert. In CHIRP lesen, Datei > Exportieren > CSV, dann hier Importieren > CHIRP-CSV. Zum Schreiben hier Exportieren > CHIRP-CSV und in CHIRP importieren.", "Questa radio si programma con CHIRP (chirpmyradio.com). Leggi la radio in CHIRP, File > Esporta > CSV, poi qui Importa > CSV di CHIRP. Per scrivere, qui Esporta > CSV di CHIRP e importalo in CHIRP.", "Эта рация программируется через CHIRP (chirpmyradio.com). Считайте рацию в CHIRP, Файл > Экспорт > CSV, затем здесь Импорт > CSV из CHIRP. Для записи: здесь Экспорт > CSV для CHIRP и импорт в CHIRP.", "该电台使用 CHIRP（chirpmyradio.com）写频。在 CHIRP 中读取电台，选择 文件 > 导出 > CSV，然后在这里 导入 > CHIRP CSV。写入时，在这里 导出 > CHIRP CSV，再导入 CHIRP。", "この無線機は CHIRP（chirpmyradio.com）で書き込みます。CHIRP で読み込み、ファイル > エクスポート > CSV を選び、ここで インポート > CHIRP CSV。書き込むときは、ここで エクスポート > CHIRP CSV し、CHIRP に取り込みます。"],
  compatible: ["Compatible radios", "Rádios compatíveis", "Radios compatibles", "Radios compatibles", "Kompatible Funkgeräte", "Radio compatibili", "Совместимые рации", "兼容电台", "対応無線機"],
  also_sold: ["Also sold as", "Também vendido como", "También vendida como", "Aussi vendue sous", "Auch verkauft als", "Venduta anche come", "Также продаётся как", "其他型号名", "別名"],
  family: ["Family", "Família", "Familia", "Famille", "Familie", "Famiglia", "Семейство", "系列", "ファミリー"],
  support: ["Support", "Suporte", "Soporte", "Prise en charge", "Unterstützung", "Supporto", "Поддержка", "支持", "対応"],
  // About
  tagline: ["Free, open-source codeplug editor for DMR and analog radios.", "Editor de codeplug livre e de código aberto para rádios DMR e analógicos.", "Editor de codeplug libre y de código abierto para radios DMR y analógicas.", "Éditeur de codeplug libre et open source pour radios DMR et analogiques.", "Freier Open-Source-Codeplug-Editor für DMR- und Analogfunkgeräte.", "Editor di codeplug libero e open source per radio DMR e analogiche.", "Свободный редактор кодплагов с открытым кодом для DMR и аналоговых раций.", "适用于 DMR 和模拟电台的免费开源码表编辑器。", "DMR・アナログ無線機向けの無料オープンソース・コードプラグエディタ。"],
  built_by: ["Built by Chris Cruz (h4ckd4d)", "Criado por Chris Cruz (h4ckd4d)", "Creado por Chris Cruz (h4ckd4d)", "Créé par Chris Cruz (h4ckd4d)", "Entwickelt von Chris Cruz (h4ckd4d)", "Creato da Chris Cruz (h4ckd4d)", "Создано Chris Cruz (h4ckd4d)", "由 Chris Cruz (h4ckd4d) 打造", "制作: Chris Cruz (h4ckd4d)"],
  license: ["Free software under the GNU GPL-3.0 or later.", "Software livre sob a licença GNU GPL-3.0 ou posterior.", "Software libre bajo la licencia GNU GPL-3.0 o posterior.", "Logiciel libre sous licence GNU GPL-3.0 ou ultérieure.", "Freie Software unter der GNU GPL-3.0 oder später.", "Software libero con licenza GNU GPL-3.0 o successiva.", "Свободное ПО под лицензией GNU GPL-3.0 или новее.", "基于 GNU GPL-3.0 或更高版本的自由软件。", "GNU GPL-3.0 以降の下で配布される自由ソフトウェアです。"],
  source: ["Source code", "Código-fonte", "Código fuente", "Code source", "Quellcode", "Codice sorgente", "Исходный код", "源代码", "ソースコード"],
  contribute: ["Every contribution is welcome: code, translations, testing with your radio, bug reports and ideas.", "Toda ajuda é bem-vinda: código, traduções, testes com o seu rádio, relatos de erros e ideias.", "Toda ayuda es bienvenida: código, traducciones, pruebas con tu radio, informes de errores e ideas.", "Toute aide est la bienvenue : code, traductions, tests avec votre radio, rapports de bugs et idées.", "Jede Hilfe ist willkommen: Code, Übersetzungen, Tests mit deinem Funkgerät, Fehlerberichte und Ideen.", "Ogni aiuto è benvenuto: codice, traduzioni, test con la tua radio, segnalazioni di bug e idee.", "Любая помощь приветствуется: код, переводы, тесты с вашей рацией, сообщения об ошибках и идеи.", "欢迎任何形式的帮助：代码、翻译、用你的电台测试、报告问题和提出想法。", "コード、翻訳、お使いの無線機でのテスト、不具合報告、アイデアなど、あらゆる協力を歓迎します。"],
  donate_text: ["h4ckCodePlug is free. If it helps you, a donation keeps development going and pays for test radios.", "O h4ckCodePlug é gratuito. Se ele te ajuda, uma doação mantém o desenvolvimento e paga rádios para testes.", "h4ckCodePlug es gratuito. Si te ayuda, una donación mantiene el desarrollo y paga radios de prueba.", "h4ckCodePlug est gratuit. S'il vous aide, un don soutient le développement et finance des radios de test.", "h4ckCodePlug ist kostenlos. Wenn es dir hilft, hält eine Spende die Entwicklung am Laufen und finanziert Testgeräte.", "h4ckCodePlug è gratuito. Se ti è utile, una donazione sostiene lo sviluppo e paga le radio di prova.", "h4ckCodePlug бесплатен. Если он вам полезен, пожертвование поддержит разработку и покупку раций для тестов.", "h4ckCodePlug 免费。如果它对你有帮助，捐赠可以支持持续开发并购买测试电台。", "h4ckCodePlug は無料です。役に立ったら、寄付で開発とテスト用無線機の購入を支えてください。"],
  thanks: ["Thanks to: RT73-utils (David Pye M0DMP), qdmr (Hannes Matuschek DM3MAT), CHIRP, RadioID.net and BrandMeister.", "Agradecimentos: RT73-utils (David Pye M0DMP), qdmr (Hannes Matuschek DM3MAT), CHIRP, RadioID.net e BrandMeister.", "Agradecimientos: RT73-utils (David Pye M0DMP), qdmr (Hannes Matuschek DM3MAT), CHIRP, RadioID.net y BrandMeister.", "Remerciements : RT73-utils (David Pye M0DMP), qdmr (Hannes Matuschek DM3MAT), CHIRP, RadioID.net et BrandMeister.", "Dank an: RT73-utils (David Pye M0DMP), qdmr (Hannes Matuschek DM3MAT), CHIRP, RadioID.net und BrandMeister.", "Grazie a: RT73-utils (David Pye M0DMP), qdmr (Hannes Matuschek DM3MAT), CHIRP, RadioID.net e BrandMeister.", "Благодарности: RT73-utils (David Pye M0DMP), qdmr (Hannes Matuschek DM3MAT), CHIRP, RadioID.net и BrandMeister.", "致谢：RT73-utils（David Pye M0DMP）、qdmr（Hannes Matuschek DM3MAT）、CHIRP、RadioID.net 和 BrandMeister。", "謝辞: RT73-utils（David Pye M0DMP）、qdmr（Hannes Matuschek DM3MAT）、CHIRP、RadioID.net、BrandMeister。"],
  // File dialogs and errors
  f_codeplug: ["Codeplug (h4ckCodePlug or radio read)", "Codeplug (h4ckCodePlug ou leitura do rádio)", "Codeplug (h4ckCodePlug o lectura de radio)", "Codeplug (h4ckCodePlug ou lecture radio)", "Codeplug (h4ckCodePlug oder Auslesung)", "Codeplug (h4ckCodePlug o lettura radio)", "Кодплаг (h4ckCodePlug или чтение рации)", "码表（h4ckCodePlug 或电台读取）", "コードプラグ（h4ckCodePlug または読み込み）"],
  f_backup: ["Radio backup", "Backup do rádio", "Copia de la radio", "Sauvegarde radio", "Funkgeräte-Backup", "Backup della radio", "Резервная копия рации", "电台备份", "無線機バックアップ"],
  desktop_only: ["Available in the desktop app only.", "Disponível só no app desktop.", "Disponible solo en la app de escritorio.", "Disponible uniquement dans l'app de bureau.", "Nur in der Desktop-App verfügbar.", "Disponibile solo nell'app desktop.", "Доступно только в настольном приложении.", "仅在桌面应用中可用。", "デスクトップアプリでのみ利用できます。"],
  // Validation: location kinds
  k_settings: ["settings", "configurações", "ajustes", "réglages", "Einstellungen", "impostazioni", "настройки", "设置", "設定"],
  k_channel: ["channel", "canal", "canal", "canal", "Kanal", "canale", "канал", "信道", "チャンネル"],
  k_contact: ["contact", "contato", "contacto", "contact", "Kontakt", "contatto", "контакт", "联系人", "連絡先"],
  k_zone: ["zone", "zona", "zona", "zone", "Zone", "zona", "зона", "区域", "ゾーン"],
  k_rx_group: ["RX group", "grupo RX", "grupo RX", "groupe RX", "RX-Gruppe", "gruppo RX", "группа RX", "接收组", "受信グループ"],
  k_scan_list: ["scan list", "lista de scan", "lista de escaneo", "liste de scan", "Scanliste", "lista di scansione", "список сканирования", "扫描列表", "スキャンリスト"],
  k_channels: ["channels", "canais", "canales", "canaux", "Kanäle", "canali", "каналы", "信道", "チャンネル"],
  k_zones: ["zones", "zonas", "zonas", "zones", "Zonen", "zone", "зоны", "区域", "ゾーン"],
  k_contacts: ["contacts", "contatos", "contactos", "contacts", "Kontakte", "contatti", "контакты", "联系人", "連絡先"],
  // Validation: messages
  v_dmr_id_range: ["DMR ID {0} out of range (max. 16776415)", "DMR ID {0} fora da faixa (máx. 16776415)", "DMR ID {0} fuera de rango (máx. 16776415)", "ID DMR {0} hors limites (max. 16776415)", "DMR-ID {0} außerhalb des Bereichs (max. 16776415)", "ID DMR {0} fuori intervallo (max 16776415)", "DMR ID {0} вне диапазона (макс. 16776415)", "DMR ID {0} 超出范围（最大 16776415）", "DMR ID {0} は範囲外です（最大 16776415）"],
  v_duplicate_name: ["duplicate name", "nome duplicado", "nombre duplicado", "nom en double", "doppelter Name", "nome duplicato", "повторяющееся имя", "名称重复", "名前が重複しています"],
  v_invalid_id: ["invalid ID {0}", "ID {0} inválido", "ID {0} no válido", "ID {0} invalide", "ungültige ID {0}", "ID {0} non valido", "неверный ID {0}", "无效 ID {0}", "無効な ID {0}"],
  v_missing_contact: ["contact '{0}' does not exist", "contato '{0}' não existe", "el contacto '{0}' no existe", "le contact « {0} » n'existe pas", "Kontakt „{0}“ existiert nicht", "il contatto '{0}' non esiste", "контакт «{0}» не существует", "联系人“{0}”不存在", "連絡先「{0}」は存在しません"],
  v_empty_name: ["empty name", "nome vazio", "nombre vacío", "nom vide", "leerer Name", "nome vuoto", "пустое имя", "名称为空", "名前が空です"],
  v_color_code: ["invalid color code {0} (0-15)", "color code {0} inválido (0–15)", "color code {0} no válido (0-15)", "color code {0} invalide (0-15)", "ungültiger Color Code {0} (0-15)", "color code {0} non valido (0-15)", "неверный цветовой код {0} (0-15)", "无效色码 {0}（0-15）", "無効なカラーコード {0}（0-15）"],
  v_timeslot: ["invalid timeslot {0} (1 or 2)", "timeslot {0} inválido (1 ou 2)", "timeslot {0} no válido (1 o 2)", "timeslot {0} invalide (1 ou 2)", "ungültiger Zeitschlitz {0} (1 oder 2)", "timeslot {0} non valido (1 o 2)", "неверный таймслот {0} (1 или 2)", "无效时隙 {0}（1 或 2）", "無効なタイムスロット {0}（1 または 2）"],
  v_missing_tx_contact: ["TX contact '{0}' does not exist", "contato TX '{0}' não existe", "el contacto TX '{0}' no existe", "le contact TX « {0} » n'existe pas", "TX-Kontakt „{0}“ existiert nicht", "il contatto TX '{0}' non esiste", "контакт TX «{0}» не существует", "发射联系人“{0}”不存在", "送信連絡先「{0}」は存在しません"],
  v_missing_rx_group: ["RX group '{0}' does not exist", "grupo RX '{0}' não existe", "el grupo RX '{0}' no existe", "le groupe RX « {0} » n'existe pas", "RX-Gruppe „{0}“ existiert nicht", "il gruppo RX '{0}' non esiste", "группа RX «{0}» не существует", "接收组“{0}”不存在", "受信グループ「{0}」は存在しません"],
  v_missing_scan_list: ["scan list '{0}' does not exist", "lista de scan '{0}' não existe", "la lista de escaneo '{0}' no existe", "la liste de scan « {0} » n'existe pas", "Scanliste „{0}“ existiert nicht", "la lista di scansione '{0}' non esiste", "список сканирования «{0}» не существует", "扫描列表“{0}”不存在", "スキャンリスト「{0}」は存在しません"],
  v_rx_out_of_band: ["RX {0} is outside the bands of the {1}", "RX {0} fora das faixas do {1}", "RX {0} fuera de las bandas de la {1}", "RX {0} hors des bandes de la {1}", "RX {0} außerhalb der Bänder des {1}", "RX {0} fuori dalle bande della {1}", "RX {0} вне диапазонов {1}", "接收 {0} 超出 {1} 的频段", "受信 {0} は {1} の帯域外です"],
  v_tx_out_of_band: ["TX {0} is outside the bands of the {1}", "TX {0} fora das faixas do {1}", "TX {0} fuera de las bandas de la {1}", "TX {0} hors des bandes de la {1}", "TX {0} außerhalb der Bänder des {1}", "TX {0} fuori dalle bande della {1}", "TX {0} вне диапазонов {1}", "发射 {0} 超出 {1} 的频段", "送信 {0} は {1} の帯域外です"],
  v_empty_zone: ["empty zone", "zona vazia", "zona vacía", "zone vide", "leere Zone", "zona vuota", "пустая зона", "区域为空", "空のゾーン"],
  v_missing_channel: ["channel '{0}' does not exist", "canal '{0}' não existe", "el canal '{0}' no existe", "le canal « {0} » n'existe pas", "Kanal „{0}“ existiert nicht", "il canale '{0}' non esiste", "канал «{0}» не существует", "信道“{0}”不存在", "チャンネル「{0}」は存在しません"],
  v_name_truncated: ["name will be cut to {0} characters", "nome será cortado em {0} caracteres", "el nombre se cortará a {0} caracteres", "le nom sera coupé à {0} caractères", "Name wird auf {0} Zeichen gekürzt", "il nome sarà troncato a {0} caratteri", "имя будет обрезано до {0} символов", "名称将截断为 {0} 个字符", "名前は {0} 文字に切り詰められます"],
  v_too_many: ["{0} items, the {1} accepts at most {2}", "{0} itens, o {1} aceita no máximo {2}", "{0} elementos, la {1} admite como máximo {2}", "{0} éléments, la {1} en accepte au plus {2}", "{0} Einträge, das {1} erlaubt höchstens {2}", "{0} elementi, la {1} ne accetta al massimo {2}", "{0} элементов, {1} принимает не более {2}", "{0} 项，{1} 最多支持 {2} 项", "{0} 件、{1} の上限は {2} 件です"],
};

const IDX: Record<Lang, number> = Object.fromEntries(LANGS.map(([code], i) => [code, i])) as Record<Lang, number>;

function detect(): Lang {
  try {
    const saved = localStorage.getItem("lang");
    if (saved && saved in IDX) return saved as Lang;
  } catch {
    /* no storage */
  }
  const nav = (typeof navigator !== "undefined" ? navigator.language : "en").slice(0, 2).toLowerCase();
  return (nav in IDX ? nav : "en") as Lang;
}

let current: Lang = detect();

export const getLang = () => current;

export function setLang(l: Lang) {
  current = l;
  try {
    localStorage.setItem("lang", l);
  } catch {
    /* no storage */
  }
  document.documentElement.lang = l;
}

/** Translate `key`, replacing {0}, {1}... with `args`. */
export function t(key: string, ...args: (string | number | null | undefined)[]): string {
  const row = D[key];
  const s = row ? row[IDX[current]] || row[0] : key;
  return s.replace(/\{(\d+)\}/g, (_, i) => String(args[+i] ?? ""));
}

/** Translate a validation issue that comes from the Rust core. */
export function issueText(i: { loc_kind: string; loc_name: string; code: string; args: string[]; location: string; message: string }) {
  const kind = D[`k_${i.loc_kind}`] ? t(`k_${i.loc_kind}`) : i.loc_kind;
  const location = i.loc_name ? `${kind} '${i.loc_name}'` : kind;
  const message = D[`v_${i.code}`] ? t(`v_${i.code}`, ...i.args) : i.message;
  return { location, message };
}

export const DONATE_URL = "https://github.com/sponsors/H4ckD4d";
export const REPO_URL = "https://github.com/H4ckD4d/h4ckCodePlug";
