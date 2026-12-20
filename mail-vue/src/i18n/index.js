import { createI18n } from 'vue-i18n';
import en from './en.js'
import zh from './zh.js'
import zhTw from './zh-tw.js'
const i18n = createI18n({
    legacy: false,
    fallbackLocale: 'en',
    messages: {
        zh,
        'zh-TW': zhTw,
        en
    },
});

export default i18n;
