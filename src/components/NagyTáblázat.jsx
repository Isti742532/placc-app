<tbody>
    {dolgozok?.map((dolgozo, index) => (
        <tr key={index}>
            <td className="border-2 border-amber-400 p-2 font-semibold">
                {dolgozo.nev}
            </td>
            {days.map((day, dayIndex) => {
                // A PHP-ból jött objektumból egyből kikérjük a dátumhoz tartozó értéket
                // Ha az adott dátum még egyáltalán nincs az adatbázisban, akkor is "Pihenőnap"-ot adunk vissza
                \$aktualisBeosztas = dolgozo.napok?.[day.formattedDate] || "Pihenőnap";
                isPiheno = aktualisBeosztas === "Pihenőnap";

                return (
                    <td key={dayIndex} className="border-2 border-amber-400 p-2">
                        <p className={`text-xs py-1 px-2 rounded text-center ${
                            $isPiheno ? 'bg-gray-200 text-gray-500' : 'bg-emerald-500 text-white font-bold'
                        }`}>
                            {\$aktualisBeosztas}
                        </p>
                    </td>
                );
            })} 
        </tr>
    ))} 
</tbody>
