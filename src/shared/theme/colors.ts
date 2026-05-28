export type ColorScheme = 'light' | 'dark';

export type ThemeColors = {
  primary: string;
  primaryHover: string;
  textPrimary: string;
  textSecondary: string;
  textInverse: string;
  bgPrimary: string;
  bgSecondary: string;
  bgCard: string;
  success: string;
  danger: string;
  warning: string;
  info: string;
  border: string;
  skeleton: string;
  skeletonHighlight: string;
  tabBarBg: string;
  headerBg: string;
  inputBg: string;
  inputBorder: string;
  placeholder: string;
};

export const lightColors: ThemeColors = {
  primary: '#2cbea0',
  primaryHover: '#26a589',
  textPrimary: '#0c1f1a',
  textSecondary: '#5a6b66',
  textInverse: '#ffffff',
  bgPrimary: '#ffffff',
  bgSecondary: '#f3f7f5',
  bgCard: '#ffffff',
  success: '#2cbea0',
  danger: '#ed6f78',
  warning: '#f8c545',
  info: '#3784c6',
  border: '#d7e0dc',
  skeleton: '#e3e9e6',
  skeletonHighlight: '#f3f7f5',
  tabBarBg: '#ffffff',
  headerBg: '#ffffff',
  inputBg: '#f3f7f5',
  inputBorder: '#d7e0dc',
  placeholder: '#9aa8a3',
};

export const darkColors: ThemeColors = {
  primary: '#3dd4b4',
  primaryHover: '#5be0c4',
  textPrimary: '#eef2f0',
  textSecondary: '#9aa8a3',
  textInverse: '#0c1f1a',
  bgPrimary: '#0c1410',
  bgSecondary: '#152019',
  bgCard: '#152019',
  success: '#3dd4b4',
  danger: '#ff8a92',
  warning: '#ffd66a',
  info: '#5fa3df',
  border: '#243029',
  skeleton: '#243029',
  skeletonHighlight: '#324239',
  tabBarBg: '#0c1410',
  headerBg: '#0c1410',
  inputBg: '#152019',
  inputBorder: '#243029',
  placeholder: '#6a7872',
};
