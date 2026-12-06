
import Footer from "../homepage/Footer/Footer";
import Header from "../homepage/Header/Header";
import MainData from "./MainData/MainData";

const MainPage = () => {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Header />
      <main className="flex-1">
        <MainData/>
      </main>
      <Footer/>
    </div>
  )
}

export default MainPage