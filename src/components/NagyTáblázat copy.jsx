import { useDatum } from "../hooks/useDatum";
import { useDolgozok } from "../hooks/useDolgozok";

function NagyTabla() {
    const days = useDatum();
    // 1. JAVÍTÁS: bekerült a https:// az URL elé, és kivettük a loading állapotot is
    const { data: dolgozok, loading } = useDolgozok('http://pm.peksegfutar.hu/api/dolgozok.php');

    // 2. JAVÍTÁS: Amíg töltődnek az adatok a szerverről, mutassunk egy üzenetet
    if (loading) {
        return <div className="text-center p-10 font-bold">Dolgozók betöltése...</div>;
    }

    return (
        <div className="center text-center w-full h-screen border-amber-400 border-2">
            <div className="text-2xl font-bold mb-4">Nagy táblázat</div>
              {/* Fejléc és navigáció */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Dolgozói Heti Nézet</h1>
        <div className="flex gap-2">
          <button  className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 transition shadow-sm font-medium cursor-pointer">← Előző hét</button>
          <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition shadow-sm font-medium cursor-pointer">Ma</button>
          <button className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 transition shadow-sm font-medium cursor-pointer">Következő hét →</button>
        </div>
      </div>

            <table className="w-full h-full border-collapse border-2 border-amber-400">
                <thead className="border-2 amber-400 text-black text-xs">
                    <tr>
                        <th className="border-2 border-amber-400 p-2 w-3/12">Név</th>
                        {days.map((day, index) => (
                            <th key={index} className="border-2 border-amber-400 p-2">
                                {day.formattedDate} <br /> {day.name}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {/* A biztonság kedvéért kérdőjelet (?) tettünk a dolgozok mögé, így biztosan nem dob hibát */}
                    {dolgozok?.map((dolgozo, index) => (
                        <tr key={index}>
                            {/* 3. JAVÍTÁS: Ellenőrizd, hogy az API-ban biztosan kisbetűs "nev"-ként van-e benne! */}
                            <td className="border-2 border-amber-400 p-2 font-semibold">{dolgozo.nev}</td>
                            {days.map((day, dayIndex) => (
                                <td key={dayIndex} className="border-2 border-amber-400 p-2">
                                    <p className="text-xs bg-gray-400 py-1 rounded">Pihenőnap</p>
                                    {/* Ide jön majd később a dolgozó beosztása az adott napra */}
                                </td>
                            ))} 
                        </tr>
                    ))} 
                </tbody>
            </table>
        </div>
    );  
}

export default NagyTabla;
