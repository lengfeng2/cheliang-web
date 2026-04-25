import request from '@/utils/request'

export interface LoginParams {
  username: string
  password: string
}

export function login(data: LoginParams) {
  return request({
    url: '/api/user/login',
    method: 'post',
    data
  })
}

export function logout() {
  return request({
    url: '/api/user/logout',
    method: 'post'
  })
}

export function getUserInfo() {
  return request({
    url: '/api/user/info',
    method: 'get'
  })
}

export function getUserList(params: { page: number; pageSize: number; keyword?: string }) {
  return request({
    url: '/api/user/list',
    method: 'get',
    params
  })
}

export function createUser(data: any) {
  return request({
    url: '/api/user',
    method: 'post',
    data
  })
}

export function updateUser(id: number, data: any) {
  return request({
    url: `/api/user/${id}`,
    method: 'put',
    data
  })
}

export function deleteUser(id: number) {
  return request({
    url: `/api/user/${id}`,
    method: 'delete'
  })
}

export function getRoleList() {
  return request({
    url: '/api/role/list',
    method: 'get'
  })
}