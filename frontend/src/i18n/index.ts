import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import ptCommon from './locales/pt-BR/common.json';
import ptAuth from './locales/pt-BR/auth.json';
import ptDashboard from './locales/pt-BR/dashboard.json';
import ptProducts from './locales/pt-BR/products.json';
import ptStockMovements from './locales/pt-BR/stock_movements.json';

import enCommon from './locales/en-US/common.json';
import enAuth from './locales/en-US/auth.json';
import enDashboard from './locales/en-US/dashboard.json';
import enProducts from './locales/en-US/products.json';
import enStockMovements from './locales/en-US/stock_movements.json';

export const resources = {
  'pt-BR': {
    common: ptCommon,
    auth: ptAuth,
    dashboard: ptDashboard,
    products: ptProducts,
    stock_movements: ptStockMovements,
  },
  'en-US': {
    common: enCommon,
    auth: enAuth,
    dashboard: enDashboard,
    products: enProducts,
    stock_movements: enStockMovements,
  },
} as const;

i18n.use(initReactI18next).init({
  resources,
  lng: 'pt-BR',
  fallbackLng: 'en-US',
  defaultNS: 'common',
  ns: ['common', 'auth', 'dashboard', 'products', 'stock_movements'],
  interpolation: {
    escapeValue: false,
  },
});

export default i18n;
