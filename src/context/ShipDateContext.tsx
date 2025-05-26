import React, { createContext, useState, useContext, ReactNode } from "react";

type ShipDateContextType = {
    selectedDate: Date | null;
    setSelectedDate: (date: Date) => void;
};

const ShipDateContext = createContext<ShipDateContextType | undefined>(undefined);

export const ShipDateProvider = ({ children }: { children: ReactNode }) => {
    const [selectedDate, setSelectedDate] = useState<Date | null>(new Date());

    return (
        <ShipDateContext.Provider value={{ selectedDate, setSelectedDate }}>
            {children}
        </ShipDateContext.Provider>
    );
};

export const useShipDate = () => {
    const context = useContext(ShipDateContext);
    if (!context) {
        throw new Error("useShipDate must be used within a ShipDateProvider");
    }
    return context;
};