<template>
  <ul>
    <li v-for="item in items" :key="item.id">
      {{ item.name }} - {{ item.price }} - {{ item.tipe }}
    </li>
  </ul>
</template>

<script>
export default {
  name: "MenuList",
  props: ["items"]
};
</script>
