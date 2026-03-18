import { Route, Routes } from "react-router-dom";
import { lazy, Suspense } from 'react';
import Gallery from "./pages/Gallerypage";

    const Landing = lazy(() => import('./pages/Ladingpage'));
    const Map = lazy(() => import('./pages/Mappage'));
    const Imgupload = lazy(() => import('./pages/Imgupload'));


export function Artrouter(){

    return(
        <>
            <Suspense fallback={<div className="h-screen bg-stone-900 flex items-center justify-center text-white text-2xl font-bold" >Loading...</div>}>
                <Routes> 
                    <Route path="/" element={<Landing />} />
                    <Route path="/map" element={<Map />} />
                    <Route path="/upload" element={<Imgupload/>} />
                </Routes>
            </Suspense> 
                <Routes>
                    <Route path="/gallery" element={<Gallery />} />
                </Routes>
        </>
    )
}