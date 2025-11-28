import React from "react";
import "./log.css";

function Footer() {
  return (
    <div
      className="w-full  text-black overflow-hidden"
      style={{ background: "#f2efe3", text: "#3b3933" }}
    >
      <div className="flex flex-col m-3 lg:flex lg:flex-row lg:m-3">
        <div className="w-[100%] lg:w-[70%]">
          <h3>About Us</h3>
          <p>
            Our expertise spans a wide array of innovative products designed to
            enhance and simplify modern living Provides stable power output for
            longer rides High energy density ensures extended runtime
            Lightweight design for easy portability Compact structure saves
            installation space Perfect for e-bikes, scooters, and DIY EV
            projects Widely used in power drills, tools, and camera rigs
            Supports robotics, drones, and RC vehicles Integrated BMS for
            overcharge protection Prevents short circuit and over-discharge
            Supports efficient fast charging option No return policy
          </p>
        </div>

        <div className="m-0 lg:m-2">
          <h3 className="ml-3">Our Products</h3>
          <p> 🐾Battery</p>
          <p> Home Automation</p>
          <p> Robotics</p>
          <p> innovative gifts</p>
        </div>

        <div className="m-0 lg:m-2">
          <h3 className="ml-3">Contact Us</h3>
          <p>Email: aman8804782801@gmail.com</p>
          <p>Phone: 9599886419</p>
          <p>
            <a href="/logout">Logout</a>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Footer;
