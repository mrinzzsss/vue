<template>
  <form @submit.prevent="$emit('submit', $event)">
    <input v-model="formData.name" placeholder="Nama" required />
    <input v-model="formData.description" placeholder="Deskripsi" required />
    <input v-model.number="formData.price" placeholder="Harga" type="number" required />
    <select v-model="formData.tipe" required>
      <option disabled value="">Pilih Tipe</option>
      <option value="makanan">Makanan</option>
      <option value="minuman">Minuman</option>
    </select>
    <input type="file" @change="$emit('file-change', $event)" />
    <button type="submit">Tambah Menu</button>
  </form>
</template>

<script>
export default {
  name: "MenuForm",
  props: ["formData"]
};
</script>
