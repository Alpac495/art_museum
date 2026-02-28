import { Route, Routes } from "react-router-dom";
import {Landing} from './pages/Ladingpage';
import {Gallery} from './pages/Gallerypage';
import {Map} from './pages/Mappage';
import Imgupload from './pages/Imgupload';


export function Artrouter(){
    return(
        <>
             <Routes>
                <Route path="/" element={<Landing />} />
                <Route path="/gallery" element={<Gallery />} />
                <Route path="/map" element={<Map />} />
                <Route path="/upload" element={<Imgupload/>} />
            </Routes>
        </>
    )
}