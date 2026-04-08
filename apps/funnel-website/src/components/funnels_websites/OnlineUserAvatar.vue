<script lang="ts" setup>
import { UIAvatar } from '@gohighlevel/ghl-ui'
import moment from 'moment'
defineProps<{
  users: any
}>()

const initials = user => {
  const { last_name: lastName, first_name: firstName } = user
  let initials = ''
  if (firstName) initials += firstName.substring(0, 1).toUpperCase()
  if (lastName) initials += lastName.substring(0, 1).toUpperCase()
  return initials
}
const userFullName = user => {
  return user.first_name + ' ' + user.last_name
}
const checkUserIsIdle = user => {
  return moment(convertedTimeStamp(user.date_update)).isBefore(
    moment().subtract(5, 'minutes')
  )
}

const convertedTimeStamp = date => {
  const dateUpdated = date.seconds * 1000 + date.nanoseconds / 1e6
  return moment(dateUpdated).toDate()
}
</script>

<template>
  <div
    v-for="user in users"
    :key="user._id"
    :class="{ 'idle-user': checkUserIsIdle(user) }"
  >
    <UIAvatar
      v-if="user.profile_photo"
      :title="userFullName(user)"
      :src="user.profile_photo"
    />
    <UIAvatar v-else-if="initials(user)" :title="userFullName(user)">{{
      initials(user)
    }}</UIAvatar>
    <UIAvatar v-else>?</UIAvatar>
  </div>
</template>
<style>
.idle-user {
  opacity: 0.5;
  background-color: #fff;
}
#active-user .n-avatar img {
  object-fit: contain !important;
}
</style>
