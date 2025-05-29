import { Progress } from "@/components/ui/progress"
import { useState, useEffect, useCallback, useMemo } from 'react'

import { Card } from "@/components/ui/card"
import { useTheme } from "@/context/ThemeContext"
import { borderRadius, getResponsiveSize } from "@/theme/base"
import Medal from '@/assets/Medal.svg'
import axios from 'axios';

export default function ShipTracking() {
    const { theme } = useTheme()
    const [iframeSrc, setIframeSrc] = useState("");
    const [containerCode, setContainerCode] = useState("TRHU4022671");
    const [requestID, setRequestId] = useState<string | null>(null);
    const [shippingLine, setShippingLine] = useState('MSC');
    const [showInputs, setShowInputs] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [shipData, setShipData] = useState([]);


    const handleSubmit = () => {
console.log("Container Code:", containerCode);
        if (!containerCode || !shippingLine) return;
        fetchTracking()
    };

    const fetchTracking = async () => {

        const formData = new URLSearchParams();
        formData.append("authCode", "4035aef40aa551496f39b51a3b59a705");
        formData.append("containerNumber", containerCode);
        formData.append("shippingLine", shippingLine);
        formData.append("emailAddress", "colin.ricardo@digitaloptima.org");

        try {
            const response = await fetch(
                "https://shipsgo.com/api/v1.1/ContainerService/PostCustomContainerForm",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/x-www-form-urlencoded",
                    },
                    body: formData,
                }
            );

            const requestId: string = await response.text();
            console.log("ShipsGo tracking request ID:", requestId);
            setRequestId(requestId)
            // Option 1: Use the iframe tracking URL directly (if available)
            const trackingMapUrl = `https://shipsgo.com/iframe/where-is-my-container/${containerCode}`;

            // Option 2: If ShipsGo has a custom iframe based on tracking ID
            // const trackingMapUrl = `https://shipsgo.com/iframe/tracking/${trackingRequestId}`;

            setIframeSrc(trackingMapUrl);
        } catch (error) {
            console.error("Error fetching ShipsGo tracking info:", error);
        }
    }

    useEffect(() => {
        // Define the message listener function
        // const ShipsgoMessagesListener = (event: any) => {
        //     if (event.data.Action === "LoadNewContainerCode") {
        //         const iframe = document.getElementById("IframeShipsgoLiveMap") as HTMLIFrameElement | null;
        //         if (iframe) {
        //             iframe.src =
        //                 "https://shipsgo.com/iframe/where-is-my-container/" +
        //                 event.data.Parameters.ContainerCode;
        //         }
        //     }
        // };

        // // Add the listener
        // window.addEventListener("message", ShipsgoMessagesListener);


       const trackingMapUrl = `https://shipsgo.com/iframe/where-is-my-container/${containerCode}`;

        setIframeSrc(trackingMapUrl);


        if (!requestID) return;

        const fetchVoyageData = async () => {
            try {
                const response = await fetch(
                    `https://shipsgo.com/api/v1.2/ContainerService/GetContainerInfo/?authCode=${'4035aef40aa551496f39b51a3b59a705'}&requestId=${requestID}&mapPoint=true`
                );

                if (!response.ok) {
                    throw new Error("Failed to fetch data");
                }

                const data = await response.json();
                console.log("Voyage Data:", data);
                setShipData(data);
            } catch (error) {
                console.error("Error fetching voyage data:", error);
            }
        };

        fetchVoyageData();
 




        // if (containerCode) {
        //     fetchTracking();
        // }

    }, [requestID]);



    return (

        <div className="w-full max-w-7xl mx-auto p-4" style={{ paddingBottom: '0px' }}>
            <Card className="p-6 shadow-md relative">

                {/* Top-right buttons */}

                {showInputs && (
                    <div className="flex flex-col md:flex-row items-start md:items-end gap-4 mb-4">
                        <input
                            type="text"
                            placeholder="Container Number"
                            value={containerCode}
                            onChange={(e) => setContainerCode(e.target.value)}
                            className="border px-3 py-2 rounded-md w-full md:w-64"
                        />
                        <input
                            type="text"
                            placeholder="Shipping Line"
                            value={shippingLine}
                            onChange={(e) => setShippingLine(e.target.value)}
                            className="border px-3 py-2 rounded-md w-full md:w-64"
                        />
                        <button
                            onClick={handleSubmit}
                            className="bg-green-600 text-white px-4 py-2 rounded-md shadow hover:bg-green-700 w-full md:w-auto"
                        >
                            Submit
                        </button>
                    </div>
                )}



                {showModal && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                        <div className="bg-white rounded-lg p-6 w-[90%] max-w-3xl">
                            <div className="flex justify-between items-center mb-4">
                                <h2 className="text-lg font-bold">Shipment #4976226</h2>
                                <button onClick={() => setShowModal(false)}>❌</button>
                            </div>

                            <table className="w-full text-sm border">
                                <thead className="bg-gray-200 text-left">
                                    <tr>
                                        <th className="p-2 border">Location</th>
                                        <th className="p-2 border">Moves</th>
                                        <th className="p-2 border">Date</th>
                                        <th className="p-2 border">Vessel</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {[
                                        {
                                            location: 'HONG KONG',
                                            move: 'Loaded on Board',
                                            date: '22/03/2025',
                                            vessel: 'MSC JULIETTE',
                                        },
                                        {
                                            location: 'HONG KONG',
                                            move: 'Departed',
                                            date: '22/03/2025',
                                            vessel: 'MSC JULIETTE',
                                        },
                                        {
                                            location: 'MANZANILLO (MEXICO)',
                                            move: 'Vessel Arrived',
                                            date: '24/04/2025',
                                            vessel: 'MSC JULIETTE',
                                        },
                                        {
                                            location: 'MANZANILLO (MEXICO)',
                                            move: 'Discharged',
                                            date: '24/04/2025',
                                            vessel: 'MSC JULIETTE',
                                        },
                                    ].map((row, idx) => (
                                        <tr key={idx}>
                                            <td className="p-2 border">{row.location}</td>
                                            <td className="p-2 border">{row.move}</td>
                                            <td className="p-2 border">{row.date}</td>
                                            <td className="p-2 border">{row.vessel}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}


                <div className="flex justify-end gap-2 mb-4">

                    {/* <button
                        className="bg-blue-600 text-white px-4 py-2 rounded-md shadow hover:bg-blue-700"
                        onClick={() => setShowInputs(!showInputs)}
                    >
                        Track Container
                    </button> */}
                    <button className="bg-blue-600 text-white px-4 py-2 rounded-lg shadow hover:bg-blue-700" onClick={() => setShowModal(true)}>
                        View Details
                    </button>

                </div>

                {/* Map Section */}
                <div className="flex flex-col gap-2">
                    <iframe
                        src={iframeSrc}
                        id="IframeShipsgoLiveMap"
                        height={520}
                        className="w-full rounded-md"
                    />
                </div>

            </Card>
        </div>
    )
}

