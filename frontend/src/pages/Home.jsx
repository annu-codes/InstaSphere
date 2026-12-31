import Feed from '../components/Feed'
import RightHome from '../components/RightHome'
import Nav from '../components/Nav'

function Home() {
  return (
    <div className="w-full min-h-screen bg-black flex justify-center md:pl-20 lg:pl-56">
      <Nav />
      <Feed />
      <RightHome />
    </div>
  )
}

export default Home
