import React, {useState}from 'react';

const PlusIcon = ({active}) => {
    const [fill, setFill] = useState('#000');
    return(
        <svg width="32" height="33" viewBox="0 0 32 33" fill='none' xmlns="http://www.w3.org/2000/svg">
            <path d="M16 32.5C24.8366 32.5 32 25.3366 32 16.5C32 7.66344 24.8366 0.5 16 0.5C7.16344 0.5 0 7.66344 0 16.5C0 25.3366 7.16344 32.5 16 32.5Z" fill="#26D07C"/>
            <path d="M21.1888 16.5003H10.8112H21.1888Z" fill="#26D07C"/>
            <path d="M16 21.689V11.3115M21.1888 16.5003H10.8112" stroke={active?'white':'black'} strokeWidth="2" strokeLinecap="round"/>
        </svg>
        
    )
};

export default PlusIcon;