import { Progress } from "@/components/ui/progress"
import { useState, useEffect, useCallback, useMemo } from 'react'

import { Card } from "@/components/ui/card"
import { useTheme } from "@/context/ThemeContext"
import { borderRadius, getResponsiveSize } from "@/theme/base"
import Medal from '@/assets/Medal.svg'

export default function ShipTracking() {
    const { theme } = useTheme()
    const progressPercentage = 60
 useEffect(() => {
    // Define the message listener function
    const ShipsgoMessagesListener = (event:any) => {
      if (event.data.Action === "LoadNewContainerCode") {
        const iframe = document.getElementById("IframeShipsgoLiveMap") as HTMLIFrameElement | null;
        if (iframe) {
          iframe.src =
            "https://shipsgo.com/iframe/where-is-my-container/" +
            event.data.Parameters.ContainerCode;
        }
      }
    };

    // Add the listener
    window.addEventListener("message", ShipsgoMessagesListener);

    // Load default container (via query param or fallback)
    const urlParams = new URLSearchParams(window.location.search);
    let defaultQuery = urlParams.get("query");

    if (!defaultQuery) defaultQuery = "default-container-code";

    // const iframe = document.getElementById("IframeShipsgoLiveMap");
    // if (iframe) {
    //   iframe.src =
    //     "https://shipsgo.com/iframe/where-is-my-container/" + defaultQuery;
    // }

    // Cleanup
    return () => {
      window.removeEventListener("message", ShipsgoMessagesListener);
    };
  }, []);
    return (
        <div className="w-full max-w-7xl mx-auto p-4" style={{ paddingBottom: '0px' }}>
            <Card className="p-6 shadow-md relative">
                <div className="flex flex-col gap-2">
                    {/* Header Section */}
                   <iframe src="https://shipsgo.com/iframe/where-is-my-container/TRHU4022671" id="IframeShipsgoLiveMap" height={520}></iframe>

                </div>
            </Card>
        </div>
    )
}

