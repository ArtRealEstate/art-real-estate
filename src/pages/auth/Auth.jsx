import { SignIn, SignUp } from "@clerk/clerk-react"
import { useLocation } from "react-router-dom"

function Auth() {
  const location = useLocation()
  const isLogin = location.pathname === "/login"

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      {isLogin ? <SignIn /> : <SignUp />}
    </div>
  )
}

export default Auth


