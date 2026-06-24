import { defineConfig } from '@apps-in-toss/web-framework/config';

export default defineConfig({
  appName: 'mylottopick',
  brand: {
    displayName: '내가 뽑는 로또 번호', // 화면에 노출될 앱의 한글 이름으로 바꿔주세요.
    primaryColor: '#3182F6', // 화면에 노출될 앱의 기본 색상으로 바꿔주세요.
    icon: 'https://static.toss.im/appsintoss/32245/a6da9b93-8330-4c6c-9860-0cbf075ba339.png', // 화면에 노출될 앱의 아이콘 이미지 주소로 바꿔주세요.
  },
  web: {
    host: 'localhost',
    port: 5173,
    commands: {
      dev: 'vite',
      build: 'vite build',
    },
  },
  permissions: [],
  outdir: 'dist',
});
