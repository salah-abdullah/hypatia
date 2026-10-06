import { createRouter, createWebHistory } from '@ionic/vue-router';
import { RouteRecordRaw } from 'vue-router';
import TabsPage from '../views/TabsPage.vue'

const routes: Array<RouteRecordRaw> = [
  {
    path: '/',
    redirect: '/tabs/dashboard'
  },
  {
    path: '/home',
    redirect: '/tabs/dashboard'
  },
  {
    path: '/tabs/',
    component: TabsPage,
    children: [
      {
        path: '',
        redirect: '/tabs/dashboard'
      },
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('../views/HomePage.vue')
      },
      {
        path: 'library',
        name: 'Library',
        component: () => import('../views/LibraryPage.vue')
      },
      {
        path: 'settings',
        name: 'Settings',
        component: () => import('../views/settings/SettingsPage.vue')
      },
      {
        path: 'chat',
        name: 'Chat',
        component: () => import('../views/ChatPage.vue')
      },
      {
        path: 'focus',
        name: 'Focus',
        component: () => import('../views/FocusPage.vue')
      },
      {
        path: 'projects',
        name: 'Projects',
        component: () => import('../views/ProjectsPage.vue')
      },
      {
        path: 'projects/:id',
        name: 'ProjectDetail',
        component: () => import('../views/ProjectDetailPage.vue')
      }
    ]
  },
  {
    path: '/topic/:id',
    name: 'Topic',
    component: () => import('../views/TopicPage.vue')
  },
  {
    path: '/add-card/:topicId?',
    name: 'AddCard',
    component: () => import('../views/AddCardPage.vue')
  },
  {
    path: '/edit-topic/:id',
    name: 'EditTopic',
    component: () => import('../views/EditTopicPage.vue')
  },
  {
    path: '/edit-card/:topicId/:cardId',
    name: 'EditCard',
    component: () => import('../views/EditCardPage.vue')
  }
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
})

export default router
