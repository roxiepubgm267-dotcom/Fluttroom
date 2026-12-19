export interface WorldLanguage {
  code: string;
  nativeName: string;
  englishName: string;
  turkishName: string;
  rtl?: boolean;
}

/**
 * Complete catalog of all ISO 639-1 world languages plus key regional variants (192 languages).
 */
export const WORLD_LANGUAGES: WorldLanguage[] = [
  { code: 'tr', nativeName: 'Türkçe', englishName: 'Turkish', turkishName: 'Türkçe' },
  { code: 'en', nativeName: 'English', englishName: 'English', turkishName: 'İngilizce' },
  { code: 'ar', nativeName: 'العربية', englishName: 'Arabic', turkishName: 'Arapça', rtl: true },
  { code: 'de', nativeName: 'Deutsch', englishName: 'German', turkishName: 'Almanca' },
  { code: 'fr', nativeName: 'Français', englishName: 'French', turkishName: 'Fransızca' },
  { code: 'es', nativeName: 'Español', englishName: 'Spanish', turkishName: 'İspanyolca' },
  { code: 'ru', nativeName: 'Русский', englishName: 'Russian', turkishName: 'Rusça' },
  { code: 'zh-CN', nativeName: '简体中文', englishName: 'Chinese (Simplified)', turkishName: 'Çince (Basitleştirilmiş)' },
  { code: 'zh-TW', nativeName: '繁體中文', englishName: 'Chinese (Traditional)', turkishName: 'Çince (Geleneksel)' },
  { code: 'ja', nativeName: '日本語', englishName: 'Japanese', turkishName: 'Japonca' },
  { code: 'ko', nativeName: '한국어', englishName: 'Korean', turkishName: 'Korece' },
  { code: 'az', nativeName: 'Azərbaycan dili', englishName: 'Azerbaijani', turkishName: 'Azerbaycanca' },
  { code: 'pt', nativeName: 'Português', englishName: 'Portuguese', turkishName: 'Portekizce' },
  { code: 'pt-BR', nativeName: 'Português (Brasil)', englishName: 'Portuguese (Brazil)', turkishName: 'Portekizce (Brezilya)' },
  { code: 'it', nativeName: 'Italiano', englishName: 'Italian', turkishName: 'İtalyanca' },
  { code: 'hi', nativeName: 'हिन्दी', englishName: 'Hindi', turkishName: 'Hintçe' },
  { code: 'fa', nativeName: 'فارسی', englishName: 'Persian', turkishName: 'Farsça', rtl: true },
  { code: 'ur', nativeName: 'اردو', englishName: 'Urdu', turkishName: 'Urduca', rtl: true },
  { code: 'id', nativeName: 'Bahasa Indonesia', englishName: 'Indonesian', turkishName: 'Endonezce' },
  { code: 'nl', nativeName: 'Nederlands', englishName: 'Dutch', turkishName: 'Felemenkçe' },
  { code: 'pl', nativeName: 'Polski', englishName: 'Polish', turkishName: 'Lehçe' },
  { code: 'uk', nativeName: 'Українська', englishName: 'Ukrainian', turkishName: 'Ukraynaca' },
  { code: 'el', nativeName: 'Ελληνικά', englishName: 'Greek', turkishName: 'Yunanca' },
  { code: 'he', nativeName: 'עברית', englishName: 'Hebrew', turkishName: 'İbranice', rtl: true },
  { code: 'ku', nativeName: 'Kurdî (Kurmancî)', englishName: 'Kurdish (Kurmanji)', turkishName: 'Kürtçe (Kurmanci)' },
  { code: 'ckb', nativeName: 'کوردی (سۆرانی)', englishName: 'Kurdish (Sorani)', turkishName: 'Kürtçe (Sorani)', rtl: true },
  { code: 'aa', nativeName: 'Afaraf', englishName: 'Afar', turkishName: 'Afarca' },
  { code: 'ab', nativeName: 'Аҧсуа', englishName: 'Abkhazian', turkishName: 'Abhazca' },
  { code: 'ae', nativeName: 'Avesta', englishName: 'Avestan', turkishName: 'Avestaca' },
  { code: 'af', nativeName: 'Afrikaans', englishName: 'Afrikaans', turkishName: 'Afrikaanca' },
  { code: 'ak', nativeName: 'Akan', englishName: 'Akan', turkishName: 'Akanca' },
  { code: 'am', nativeName: 'አማርኛ', englishName: 'Amharic', turkishName: 'Amharca' },
  { code: 'an', nativeName: 'Aragonés', englishName: 'Aragonese', turkishName: 'Aragonca' },
  { code: 'as', nativeName: 'অসমীয়া', englishName: 'Assamese', turkishName: 'Assamca' },
  { code: 'av', nativeName: 'Авар мацӀ', englishName: 'Avaric', turkishName: 'Avarca' },
  { code: 'ay', nativeName: 'Aymar aru', englishName: 'Aymara', turkishName: 'Aymaraca' },
  { code: 'ba', nativeName: 'Башҡорт теле', englishName: 'Bashkir', turkishName: 'Başkurtça' },
  { code: 'be', nativeName: 'Беларуская', englishName: 'Belarusian', turkishName: 'Belarusça' },
  { code: 'bg', nativeName: 'Български', englishName: 'Bulgarian', turkishName: 'Bulgarca' },
  { code: 'bh', nativeName: 'भोजपुरी', englishName: 'Bihari', turkishName: 'Biharca' },
  { code: 'bi', nativeName: 'Bislama', englishName: 'Bislama', turkishName: 'Bislamaca' },
  { code: 'bm', nativeName: 'Bamanankan', englishName: 'Bambara', turkishName: 'Bambaraca' },
  { code: 'bn', nativeName: 'বাংলা', englishName: 'Bengali', turkishName: 'Bengalce' },
  { code: 'bo', nativeName: 'བོད་ཡིག', englishName: 'Tibetan', turkishName: 'Tibetçe' },
  { code: 'br', nativeName: 'Brezhoneg', englishName: 'Breton', turkishName: 'Bretonca' },
  { code: 'bs', nativeName: 'Bosanski', englishName: 'Bosnian', turkishName: 'Boşnakça' },
  { code: 'ca', nativeName: 'Català', englishName: 'Catalan', turkishName: 'Katalanca' },
  { code: 'ce', nativeName: 'Нохчийн мотт', englishName: 'Chechen', turkishName: 'Çeçence' },
  { code: 'ch', nativeName: 'Chamoru', englishName: 'Chamorro', turkishName: 'Çamorroca' },
  { code: 'co', nativeName: 'Corsu', englishName: 'Corsican', turkishName: 'Korsikaca' },
  { code: 'cr', nativeName: 'ᓀᐦᐃᔭᐍᐏᐣ', englishName: 'Cree', turkishName: 'Krice' },
  { code: 'cs', nativeName: 'Čeština', englishName: 'Czech', turkishName: 'Çekçe' },
  { code: 'cu', nativeName: 'Словѣньскъ', englishName: 'Church Slavic', turkishName: 'Kilise Slavcası' },
  { code: 'cv', nativeName: 'Чӑваш чӗлхи', englishName: 'Chuvash', turkishName: 'Çuvaşça' },
  { code: 'cy', nativeName: 'Cymraeg', englishName: 'Welsh', turkishName: 'Galce' },
  { code: 'da', nativeName: 'Dansk', englishName: 'Danish', turkishName: 'Danca' },
  { code: 'dv', nativeName: 'ދިވެހި', englishName: 'Divehi', turkishName: 'Maldivce', rtl: true },
  { code: 'dz', nativeName: 'རྫོང་ཁ', englishName: 'Dzongkha', turkishName: 'Butanca (Dzongkha)' },
  { code: 'ee', nativeName: 'Eʋegbe', englishName: 'Ewe', turkishName: 'Ewece' },
  { code: 'eo', nativeName: 'Esperanto', englishName: 'Esperanto', turkishName: 'Esperanto' },
  { code: 'et', nativeName: 'Eesti', englishName: 'Estonian', turkishName: 'Estonca' },
  { code: 'eu', nativeName: 'Euskara', englishName: 'Basque', turkishName: 'Baskça' },
  { code: 'ff', nativeName: 'Fulfulde', englishName: 'Fulah', turkishName: 'Fulaca' },
  { code: 'fi', nativeName: 'Suomi', englishName: 'Finnish', turkishName: 'Fince' },
  { code: 'fj', nativeName: 'Vosa Vakaviti', englishName: 'Fijian', turkishName: 'Fijice' },
  { code: 'fo', nativeName: 'Føroyskt', englishName: 'Faroese', turkishName: 'Faroece' },
  { code: 'fy', nativeName: 'Frysk', englishName: 'Western Frisian', turkishName: 'Batı Frizcesi' },
  { code: 'ga', nativeName: 'Gaeilge', englishName: 'Irish', turkishName: 'İrlandaca' },
  { code: 'gd', nativeName: 'Gàidhlig', englishName: 'Scottish Gaelic', turkishName: 'İskoç Galcesi' },
  { code: 'gl', nativeName: 'Galego', englishName: 'Galician', turkishName: 'Galiçyaca' },
  { code: 'gn', nativeName: 'Avañeʼẽ', englishName: 'Guarani', turkishName: 'Guaranice' },
  { code: 'gu', nativeName: 'ગુજરાતી', englishName: 'Gujarati', turkishName: 'Guceratça' },
  { code: 'gv', nativeName: 'Gaelg', englishName: 'Manx', turkishName: 'Manksça' },
  { code: 'ha', nativeName: 'Hausa', englishName: 'Hausa', turkishName: 'Hausaca' },
  { code: 'ho', nativeName: 'Hiri Motu', englishName: 'Hiri Motu', turkishName: 'Hiri Motuca' },
  { code: 'hr', nativeName: 'Hrvatski', englishName: 'Croatian', turkishName: 'Hırvatça' },
  { code: 'ht', nativeName: 'Kreyòl ayisyen', englishName: 'Haitian Creole', turkishName: 'Haiti Kreyolü' },
  { code: 'hu', nativeName: 'Magyar', englishName: 'Hungarian', turkishName: 'Macarca' },
  { code: 'hy', nativeName: 'Հայերեն', englishName: 'Armenian', turkishName: 'Ermenice' },
  { code: 'hz', nativeName: 'Otjiherero', englishName: 'Herero', turkishName: 'Hereroca' },
  { code: 'ia', nativeName: 'Interlingua', englishName: 'Interlingua', turkishName: 'İnterlingua' },
  { code: 'ie', nativeName: 'Interlingue', englishName: 'Interlingue', turkishName: 'İnterlingue' },
  { code: 'ig', nativeName: 'Asụsụ Igbo', englishName: 'Igbo', turkishName: 'İgboca' },
  { code: 'ii', nativeName: 'ꆈꌠ꒿', englishName: 'Sichuan Yi', turkishName: 'Sichuan Yice' },
  { code: 'ik', nativeName: 'Iñupiaq', englishName: 'Inupiaq', turkishName: 'İnyupikçe' },
  { code: 'io', nativeName: 'Ido', englishName: 'Ido', turkishName: 'İdo' },
  { code: 'is', nativeName: 'Íslenska', englishName: 'Icelandic', turkishName: 'İzlandaca' },
  { code: 'iu', nativeName: 'ᐃᓄᒃᑎᑐᑦ', englishName: 'Inuktitut', turkishName: 'İnuktitutça' },
  { code: 'jv', nativeName: 'Basa Jawa', englishName: 'Javanese', turkishName: 'Cavaca' },
  { code: 'ka', nativeName: 'ქართული', englishName: 'Georgian', turkishName: 'Gürcüce' },
  { code: 'kg', nativeName: 'Kikongo', englishName: 'Kongo', turkishName: 'Kongoca' },
  { code: 'ki', nativeName: 'Gĩkũyũ', englishName: 'Kikuyu', turkishName: 'Kikuyuca' },
  { code: 'kj', nativeName: 'Kuanyama', englishName: 'Kuanyama', turkishName: 'Kuanyamaca' },
  { code: 'kk', nativeName: 'Қазақ тілі', englishName: 'Kazakh', turkishName: 'Kazakça' },
  { code: 'kl', nativeName: 'Kalaallisut', englishName: 'Kalaallisut', turkishName: 'Grönlandca' },
  { code: 'km', nativeName: 'ភាសាខ្មែរ', englishName: 'Khmer', turkishName: 'Kmerce' },
  { code: 'kn', nativeName: 'ಕನ್ನಡ', englishName: 'Kannada', turkishName: 'Kannadaca' },
  { code: 'kr', nativeName: 'Kanuri', englishName: 'Kanuri', turkishName: 'Kanurice' },
  { code: 'ks', nativeName: 'कश्मीरी / كشميري', englishName: 'Kashmiri', turkishName: 'Keşmirce', rtl: true },
  { code: 'kv', nativeName: 'Коми кыв', englishName: 'Komi', turkishName: 'Komice' },
  { code: 'kw', nativeName: 'Kernewek', englishName: 'Cornish', turkishName: 'Kernevekçe' },
  { code: 'ky', nativeName: 'Кыргызча', englishName: 'Kyrgyz', turkishName: 'Kırgızca' },
  { code: 'la', nativeName: 'Latina', englishName: 'Latin', turkishName: 'Latince' },
  { code: 'lb', nativeName: 'Lëtzebuergesch', englishName: 'Luxembourgish', turkishName: 'Lüksemburgca' },
  { code: 'lg', nativeName: 'Luganda', englishName: 'Ganda', turkishName: 'Gandaca' },
  { code: 'li', nativeName: 'Limburgs', englishName: 'Limburgish', turkishName: 'Limburgca' },
  { code: 'ln', nativeName: 'Lingála', englishName: 'Lingala', turkishName: 'Lingalaca' },
  { code: 'lo', nativeName: 'ພາສາລາວ', englishName: 'Lao', turkishName: 'Laoca' },
  { code: 'lt', nativeName: 'Lietuvių', englishName: 'Lithuanian', turkishName: 'Litvanca' },
  { code: 'lu', nativeName: 'Kiluba', englishName: 'Luba-Katanga', turkishName: 'Luba-Katangaca' },
  { code: 'lv', nativeName: 'Latviešu', englishName: 'Latvian', turkishName: 'Letonca' },
  { code: 'mg', nativeName: 'Malagasy', englishName: 'Malagasy', turkishName: 'Malgaşça' },
  { code: 'mh', nativeName: 'Kajin M̧ajeļ', englishName: 'Marshallese', turkishName: 'Marshallca' },
  { code: 'mi', nativeName: 'Te Reo Māori', englishName: 'Maori', turkishName: 'Maorice' },
  { code: 'mk', nativeName: 'Македонски', englishName: 'Macedonian', turkishName: 'Makedonca' },
  { code: 'ml', nativeName: 'മലയാളം', englishName: 'Malayalam', turkishName: 'Malayalamca' },
  { code: 'mn', nativeName: 'Монгол', englishName: 'Mongolian', turkishName: 'Moğolca' },
  { code: 'mr', nativeName: 'मराठी', englishName: 'Marathi', turkishName: 'Marathice' },
  { code: 'ms', nativeName: 'Bahasa Melayu', englishName: 'Malay', turkishName: 'Malayca' },
  { code: 'mt', nativeName: 'Malti', englishName: 'Maltese', turkishName: 'Maltaca' },
  { code: 'my', nativeName: 'မြန်မာစာ', englishName: 'Burmese', turkishName: 'Birmanca' },
  { code: 'na', nativeName: 'Dorerin Naoero', englishName: 'Nauru', turkishName: 'Nauruca' },
  { code: 'nb', nativeName: 'Norsk Bokmål', englishName: 'Norwegian Bokmål', turkishName: 'Norveççe (Bokmål)' },
  { code: 'nd', nativeName: 'isiNdebele', englishName: 'North Ndebele', turkishName: 'Kuzey Ndebelece' },
  { code: 'ne', nativeName: 'नेपाली', englishName: 'Nepali', turkishName: 'Nepalce' },
  { code: 'ng', nativeName: 'Owambo', englishName: 'Ndonga', turkishName: 'Ndongaca' },
  { code: 'nn', nativeName: 'Norsk Nynorsk', englishName: 'Norwegian Nynorsk', turkishName: 'Norveççe (Nynorsk)' },
  { code: 'no', nativeName: 'Norsk', englishName: 'Norwegian', turkishName: 'Norveççe' },
  { code: 'nr', nativeName: 'isiNdebele', englishName: 'South Ndebele', turkishName: 'Güney Ndebelece' },
  { code: 'nv', nativeName: 'Diné bizaad', englishName: 'Navajo', turkishName: 'Navahoca' },
  { code: 'ny', nativeName: 'ChiCheŵa', englishName: 'Chichewa', turkishName: 'Çiçevaca' },
  { code: 'oc', nativeName: 'Occitan', englishName: 'Occitan', turkishName: 'Oksitanca' },
  { code: 'oj', nativeName: 'ᐊᓂᔑᓈᐯᒧᐎᓐ', englishName: 'Ojibwa', turkishName: 'Ocibvaca' },
  { code: 'om', nativeName: 'Afaan Oromoo', englishName: 'Oromo', turkishName: 'Oromoca' },
  { code: 'or', nativeName: 'ଓଡ଼ିଆ', englishName: 'Odia', turkishName: 'Oriyaca' },
  { code: 'os', nativeName: 'Ирон æвзаг', englishName: 'Ossetian', turkishName: 'Osetçe' },
  { code: 'pa', nativeName: 'ਪੰਜਾਬੀ', englishName: 'Punjabi', turkishName: 'Pencapça' },
  { code: 'pi', nativeName: 'पाऴि', englishName: 'Pali', turkishName: 'Palice' },
  { code: 'ps', nativeName: 'پښتو', englishName: 'Pashto', turkishName: 'Peştuca', rtl: true },
  { code: 'qu', nativeName: 'Runa Simi', englishName: 'Quechua', turkishName: 'Keçuvaca' },
  { code: 'rm', nativeName: 'Rumantsch', englishName: 'Romansh', turkishName: 'Romanşça' },
  { code: 'rn', nativeName: 'Ikirundi', englishName: 'Rundi', turkishName: 'Kirundice' },
  { code: 'ro', nativeName: 'Română', englishName: 'Romanian', turkishName: 'Rumence' },
  { code: 'rw', nativeName: 'Ikinyarwanda', englishName: 'Kinyarwanda', turkishName: 'Kinyarvandaca' },
  { code: 'sa', nativeName: 'संस्कृतम्', englishName: 'Sanskrit', turkishName: 'Sanskritçe' },
  { code: 'sc', nativeName: 'Sardu', englishName: 'Sardinian', turkishName: 'Sarduca' },
  { code: 'sd', nativeName: 'سنڌي', englishName: 'Sindhi', turkishName: 'Sindhice', rtl: true },
  { code: 'se', nativeName: 'Davvisámegiella', englishName: 'Northern Sami', turkishName: 'Kuzey Samice' },
  { code: 'sg', nativeName: 'Yângâ tî sängö', englishName: 'Sango', turkishName: 'Sangoca' },
  { code: 'si', nativeName: 'සිංහල', englishName: 'Sinhala', turkishName: 'Seylanca' },
  { code: 'sk', nativeName: 'Slovenčina', englishName: 'Slovak', turkishName: 'Slovakça' },
  { code: 'sl', nativeName: 'Slovenščina', englishName: 'Slovenian', turkishName: 'Slovence' },
  { code: 'sm', nativeName: 'Gagana Sāmoa', englishName: 'Samoan', turkishName: 'Samoaca' },
  { code: 'sn', nativeName: 'chiShona', englishName: 'Shona', turkishName: 'Şonaca' },
  { code: 'so', nativeName: 'Soomaaliga', englishName: 'Somali', turkishName: 'Somalice' },
  { code: 'sq', nativeName: 'Shqip', englishName: 'Albanian', turkishName: 'Arnavutça' },
  { code: 'sr', nativeName: 'Српски', englishName: 'Serbian', turkishName: 'Sırpça' },
  { code: 'ss', nativeName: 'SiSwati', englishName: 'Swati', turkishName: 'Svatice' },
  { code: 'st', nativeName: 'Sesotho', englishName: 'Southern Sotho', turkishName: 'Güney Sotoca' },
  { code: 'su', nativeName: 'Basa Sunda', englishName: 'Sundanese', turkishName: 'Sundaca' },
  { code: 'sv', nativeName: 'Svenska', englishName: 'Swedish', turkishName: 'İsveççe' },
  { code: 'sw', nativeName: 'Kiswahili', englishName: 'Swahili', turkishName: 'Svahilice' },
  { code: 'ta', nativeName: 'தமிழ்', englishName: 'Tamil', turkishName: 'Tamilce' },
  { code: 'te', nativeName: 'తెలుగు', englishName: 'Telugu', turkishName: 'Teluguca' },
  { code: 'tg', nativeName: 'Тоҷикӣ', englishName: 'Tajik', turkishName: 'Tacikçe' },
  { code: 'th', nativeName: 'ไทย', englishName: 'Thai', turkishName: 'Tayca' },
  { code: 'ti', nativeName: 'ትግርኛ', englishName: 'Tigrinya', turkishName: 'Tigrinyaca' },
  { code: 'tk', nativeName: 'Türkmençe', englishName: 'Turkmen', turkishName: 'Türkmence' },
  { code: 'tl', nativeName: 'Tagalog', englishName: 'Tagalog', turkishName: 'Tagalogca' },
  { code: 'fil', nativeName: 'Filipino', englishName: 'Filipino', turkishName: 'Filipince' },
  { code: 'tn', nativeName: 'Setswana', englishName: 'Tswana', turkishName: 'Tsvanaca' },
  { code: 'to', nativeName: 'Faka Tonga', englishName: 'Tonga', turkishName: 'Tongaca' },
  { code: 'ts', nativeName: 'Xitsonga', englishName: 'Tsonga', turkishName: 'Tsongaca' },
  { code: 'tt', nativeName: 'Татар теле', englishName: 'Tatar', turkishName: 'Tatarca' },
  { code: 'tw', nativeName: 'Twi', englishName: 'Twi', turkishName: 'Tvice' },
  { code: 'ty', nativeName: 'Reo Tahiti', englishName: 'Tahitian', turkishName: 'Tahitice' },
  { code: 'ug', nativeName: 'ئۇيغۇرچە', englishName: 'Uyghur', turkishName: 'Uygurca', rtl: true },
  { code: 'uz', nativeName: 'Oʻzbekcha', englishName: 'Uzbek', turkishName: 'Özbekçe' },
  { code: 've', nativeName: 'Tshivenḓa', englishName: 'Venda', turkishName: 'Vendaca' },
  { code: 'vi', nativeName: 'Tiếng Việt', englishName: 'Vietnamese', turkishName: 'Vietnamca' },
  { code: 'vo', nativeName: 'Volapük', englishName: 'Volapük', turkishName: 'Volapük' },
  { code: 'wa', nativeName: 'Walon', englishName: 'Walloon', turkishName: 'Valonca' },
  { code: 'wo', nativeName: 'Wollof', englishName: 'Wolof', turkishName: 'Volofça' },
  { code: 'xh', nativeName: 'isiXhosa', englishName: 'Xhosa', turkishName: 'Zosaca' },
  { code: 'yi', nativeName: 'ייִדיש', englishName: 'Yiddish', turkishName: 'Yidiş', rtl: true },
  { code: 'yo', nativeName: 'Yorùbá', englishName: 'Yoruba', turkishName: 'Yorubaca' },
  { code: 'za', nativeName: 'Saɯ cueŋƅ', englishName: 'Zhuang', turkishName: 'Cuangca' },
  { code: 'zu', nativeName: 'isiZulu', englishName: 'Zulu', turkishName: 'Zuluca' },
  { code: 'yue', nativeName: '粵語', englishName: 'Cantonese', turkishName: 'Kantonca' },
  { code: 'haw', nativeName: 'ʻŌlelo Hawaiʻi', englishName: 'Hawaiian', turkishName: 'Havaice' },
  { code: 'ceb', nativeName: 'Cebuano', englishName: 'Cebuano', turkishName: 'Sebuanoca' },
  { code: 'hmn', nativeName: 'Hmoob', englishName: 'Hmong', turkishName: 'Hmongca' },
  { code: 'ber', nativeName: 'ⵜⴰⵎⴰⵣⵉⵖⵜ', englishName: 'Tamazight', turkishName: 'Berberice (Tamazight)' },
];

export const POPULAR_LANGUAGE_CODES = ['tr', 'en', 'ar', 'de', 'fr', 'es', 'ru', 'ja', 'ko', 'zh-CN', 'az', 'fa'];

function normalizeSearch(text: string): string {
  return text
    .toLocaleLowerCase('tr')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ı/g, 'i')
    .trim();
}

export const SYSTEM_LANG_CODE = 'system';

export function findLanguageByCode(code: string): WorldLanguage {
  return WORLD_LANGUAGES.find((l) => l.code === code) || WORLD_LANGUAGES[0];
}

export function resolveSystemLanguage(navLang?: string): string {
  const raw =
    navLang ??
    (typeof navigator !== 'undefined' ? navigator.language || navigator.languages?.[0] || '' : '');
  if (!raw) return 'tr';
  const normalized = raw.trim().replace(/_/g, '-');
  const lower = normalized.toLowerCase();

  // Exact match (case-insensitive)
  const exact = WORLD_LANGUAGES.find((l) => l.code.toLowerCase() === lower);
  if (exact) return exact.code;

  // Chinese script variants
  if (lower.startsWith('zh')) {
    if (lower.includes('hant') || lower.includes('-tw') || lower.includes('-hk') || lower.includes('-mo')) {
      return 'zh-TW';
    }
    return 'zh-CN';
  }
  if (lower.startsWith('pt-br')) return 'pt-BR';

  // Base ISO 639-1 / 639-2 prefix
  const base = lower.split('-')[0];
  const byBase = WORLD_LANGUAGES.find((l) => l.code.toLowerCase() === base);
  if (byBase) return byBase.code;

  return 'en';
}

export function resolveEffectiveLanguageCode(pref: string, navLang?: string): string {
  if (!pref || pref === SYSTEM_LANG_CODE) {
    return resolveSystemLanguage(navLang);
  }
  const match = WORLD_LANGUAGES.find((l) => l.code === pref);
  return match ? match.code : 'en';
}

export function searchLanguages(query: string, list: WorldLanguage[] = WORLD_LANGUAGES): WorldLanguage[] {
  const q = normalizeSearch(query);
  if (!q) return list;
  return list.filter((lang) => {
    const hay = [lang.code, lang.nativeName, lang.englishName, lang.turkishName]
      .map(normalizeSearch)
      .join(' ');
    return hay.includes(q);
  });
}

