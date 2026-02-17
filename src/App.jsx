import images from "./data/images";
import Slider from "./components/slider/Slider";

function App() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100 p-6">
            <Slider images={images} />
        </div>
    );
}

export default App;
