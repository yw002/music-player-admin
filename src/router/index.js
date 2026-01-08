import Vue from 'vue'
import Router from 'vue-router'
import Layout from '@/components/Layout'
import consumer_list from '@/views/consumer/list'
import songList_list from '@/views/songList/list'
import singer_list from '@/views/singer/list'
import song_list from '@/views/song/list'

Vue.use(Router)

export default new Router({
  routes: [
    {
      path: '/',
      name: 'Layout',
      redirect: '/consumer_list', // 重定向到用户列表
      component: Layout, // 组件（页面）
      children: [ // 子路由配置，显示在Layout里面的router-view
        {
          path: '/consumer_list',
          name: 'consumer_list',
          component: consumer_list
        },
        {
          path: '/singer_list',
          name: 'singer_list',
          component: singer_list
        },
        {
          path: '/songList_list',
          name: 'songList_list',
          component: songList_list
        },
        {
          path: '/song_list',
          name: 'song_list',
          component: song_list
        },
      ]
    },
  ]
})
