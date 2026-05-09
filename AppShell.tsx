import { Outlet } from 'react-router-dom'
import { FloatingExpert } from './FloatingExpert'

/** 登录后所有界面右下角常驻专家 */
export function AppShell() {
  return (
    <>
      <Outlet />
      <FloatingExpert />
    </>
  )
}
