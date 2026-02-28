

export function Footer(){
    return(
        <footer className="w-full py-12 border-t bg-[#1A1A1A]">
        <div className="container mx-auto px-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
            {/* 로고 및 저작권 */}
            <div>
                <h2 className="text-xl text-gray-400 font-light tracking-[0.3em] uppercase">Art Museum</h2>
                <p className="text-xs text-gray-400 mt-2 font-light">
                © 2026 Art Museum. All rights reserved.
                </p>
            </div>

            {/* 내비게이션 소대문자 혼용 */}
            <div className="flex gap-10 text-sm tracking-wider font-light text-gray-600">
                <a href="#" className="hover:text-black transition-colors">Privacy</a>
                <a href="#" className="hover:text-black transition-colors">Terms</a>
                <a href="#" className="hover:text-black transition-colors">Contact</a>
            </div>
            </div>
        </div>
        </footer>
           
        
    )
}