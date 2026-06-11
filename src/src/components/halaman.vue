<template>
  <div>
    <Navbar />
    <div class="container">
      <h1>Kopi Kita - Menu</h1>
      <MenuForm :formData="newMenu" @submit="submitMenu" @file-change="handleFileUpload" />
      <h2>Daftar Menu</h2>
      <MenuList :items="menu" />
    </div>
  </div>
</template>

<script>
import Navbar from './Navbar.vue'
import MenuForm from './MenuForm.vue'
import MenuList from './MenuList.vue'

export default {
  name: 'Halaman',
  components: {
    Navbar,
    MenuForm,
    MenuList
  },
  data() {
    return {
      newMenu: {
        name: '',
        description: '',
        price: null,
        tipe: ''
      },
      menu: []
    }
  },
  methods: {
    submitMenu() {
      // Tambahkan implementasi asli dari submitMenu di sini
    },
    handleFileUpload(event) {
      // Tambahkan implementasi asli dari handleFileUpload di sini
    }
  }
}
</script>
