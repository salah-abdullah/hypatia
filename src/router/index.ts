import { createRouter, createWebHistory } from '@ionic/vue-router';
import { RouteRecordRaw } from 'vue-router';
import HomePage from '../views/HomePage.vue'
import SettingsPage from '../views/SettingsPage.vue'

const routes: Array<RouteRecordRaw> = [
  {
    path: '/',
    redirect: '/home'
  },
  {
    path: '/home',
    name: 'Home',
    component: HomePage
  },
  {
    path: '/topic/:id',
    name: 'Topic',
    component: () => import('../views/TopicPage.vue')
  },
  {
    path: '/settings',
    name: 'Settings',
    component: SettingsPage
  },
  {
    path: '/add-card',
    name: 'AddCard',
    component: () => import('../views/AddCardPage.vue')
  },
  {
    path: '/edit-topic/:id',
    name: 'EditTopic',
    component: () => import('../views/EditTopicPage.vue')
  }
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
})

export default router
