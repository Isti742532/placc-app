import  {useDatum}   from "../hook/useDatum";
    
function NagyTabla() {
    const days = useDatum();

    return(
        <div className="center text-center w-full h-screen border-amber-400 border-2">
            <div className="text-2xl font-bold mb-4">Nagy táblázat</div>
            <table className="w-full h-full border-collapse border-2 border-amber-400">
                <thead className="border-2 amber-400 text-black text-xs">
                    <tr>
                        <th className="border-2 border-amber-400 p-2 w-3/12">Név</th>
                        {days.map((day, index) => (
                            <th key={index} className="border-2 border-amber-400 p-2">{day.formattedDate} <br></br> {day.name}</th>
                        ))}
                    </tr>
                    
                </thead>
                <tbody>
                    <tr>
                        <td className="border-2 border-amber-400 p-2">John Doe</td>
                        <td className="border-2 border-amber-400 p-2">30</td>
                        
                    </tr>
                    <tr>
                        <td className="border-2 border-amber-400 p-2">Johni Doe</td>
                        <td className="border-2 border-amber-400 p-2">15</td>
                        
                    </tr>
                </tbody>
            </table>
        </div>
    );  
}

export default NagyTabla