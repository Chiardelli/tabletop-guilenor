import { createRouter, createWebHistory } from 'vue-router';
import WorkspaceView from '../views/WorkspaceView.vue';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'gm', component: WorkspaceView, props: { initialLayout: 'gm' } },
    { path: '/gm', redirect: '/' },
    { path: '/preview', name: 'preview', component: WorkspaceView, props: { initialLayout: 'split' } },
    { path: '/player', name: 'player', component: WorkspaceView, props: { initialLayout: 'player', isExternalPlayer: true } }
  ]
});

export default router;
