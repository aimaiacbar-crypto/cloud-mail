import i18next from 'i18next';
import zh from './zh.js'
import zhTw from './zh-tw.js'
import en from './en.js'
import app from '../hono/hono';

function normalizeLang(header) {
	const lang = (header || 'en').toLowerCase()
	if (/^zh-(tw|hk|mo|hant)/.test(lang)) return 'zh-TW'
	if (lang.startsWith('zh')) return 'zh'
	return 'en'
}

app.use('*', async (c, next) => {
	const lang = normalizeLang(c.req.header('accept-language'))
	await i18next.changeLanguage(lang)
	return await next()
})

const resources = {
	en: {
		translation: en
	},
	zh: {
		translation: zh,
	},
	'zh-TW': {
		translation: zhTw,
	},
};

i18next.init({
	fallbackLng: 'en',
	resources,
});

export const t = (key, values) => i18next.t(key, values)

export default i18next;
