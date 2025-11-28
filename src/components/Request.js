import React, { useState, useEffect, useId } from "react";
import Navbar from "./nav";
import Footer from "./footer";
import Modal from "react-modal";
import "./log2.css";
import { SlArrowLeft, SlArrowRight } from "react-icons/sl";
import { FaAddressCard } from "react-icons/fa";
import { FaCalendar } from "react-icons/fa";
import { FaAddressBook } from "react-icons/fa";
import { FaRegHourglass } from "react-icons/fa";
import { PiX } from "react-icons/pi";
import { useLocation } from "react-router-dom";
import { useNavigate, Link } from "react-router-dom";

function useQuery() {
  return new URLSearchParams(useLocation().search);
}

const Request = () => {
  // Separate state for each modal form
  const [modal1Data, setModal1Data] = useState({
    email: "",
    mobile: "",
    firstname: "",
    lastname: "",
    quantity: "",
    enddate: "",
    id: "",
    address: "",
    city: "",
    pin: "",
    orderid: "",
    position: "",
  });
  const [item, setItem] = useState(null);
  const nav1 = useNavigate();
  // Get data from localStorage
  const savedLoadTypes = localStorage.getItem("loadTypes");

  // Parse the JSON string back to an array (if it exists)
  const loadTypesArray = savedLoadTypes ? JSON.parse(savedLoadTypes) : [];
  // Handlers for each modal
  const handleModal1Change = (e) => {
    const { name, value } = e.target;
    setModal1Data((prev) => ({ ...prev, [name]: value }));
  };

  function showLoadingAlert() {
    const alertBox = document.getElementById("custom-alert");
    alertBox.style.display = "block"; // Show the alert

    const alertBox1 = document.getElementById("form1");
    alertBox1.style.display = "none"; // Show the alert
    setTimeout(() => {
      alertBox.style.display = "none";
      alertBox1.style.display = "block"; // Hide the alert
    }, 3000);
  }

  // Submission handlers for each modal
  const handleSubmitModal1 = (e) => {
    e.preventDefault();

    showLoadingAlert();
    console.log("Modal 1 Data:", modal1Data);

    fetch("https://batteryfista.com/api.php", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(modal1Data),
    })
      .then((response) => response.json())
      .then((data) => {
        if (data.error) {
          console.error("Error:", data.error);
          alert("aman", data.error);
        } else {
          alert("Order Submitted: " + data.message);

          nav1("/");
          console.log("Success:", data.message);
        }
      })
      .catch((error) => {
        console.error("Error:", error);
        alert(error);
      });
  };

  // Find the item with id 2
  const query = useQuery();
  const id = query.get("id");
  const orderid = `${Date.now()}-${Math.floor(Math.random() * 1000000)}`;

  useEffect(() => {
    if (id) {
      setModal1Data((prevData) => ({
        ...prevData,
        id: id, // Set the id from query parameter
      }));
    }
    if (orderid) {
      setModal1Data((prevData) => ({
        ...prevData,
        orderid: orderid, // Set the id from query parameter
      }));
    }
  }, [id]);

  const quantity = query.get("quantity");

  useEffect(() => {
    if (quantity) {
      setModal1Data((prevData) => ({
        ...prevData,
        quantity: quantity, // Set the id from query parameter
      }));
    }
  }, [quantity]);

  useEffect(() => {
    if (!id) return;

    const itemWithId2 = loadTypesArray.find(
      (item) => parseInt(item.id, 10) === parseInt(id, 10)
    );
    console.log(itemWithId2);

    if (itemWithId2) {
      setItem(itemWithId2);
    } else {
      console.error("No item found for ID:", id);
      setItem(null);
    }
  }, [id, loadTypesArray]); // runs whenever id or array changes

  const css = `
    @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@100;300;400;500;600&display=swap');

    *{
      margin: 0;
      padding: 0;
      box-sizing: border-box;
      border: none;
      outline: none;
      font-family: 'Poppins', sans-serif;
      text-transform: capitalize;
      transition: all 0.2s linear;
    }

    .container{
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      padding: 25px;
      background: #eef3f4ff;
    }

    .container form {
      width: 700px;
      padding: 20px;
      background: #fff;
      box-shadow: 5px 5px 30px rgba(0, 0, 0, 0.2);
    }

    .container form .row{
      display: flex;
      flex-wrap: wrap;
      gap: 15px;
    }

    .container form .row .col{
      flex: 1 1 250px;
    }

    .col .title{
      font-size: 20px;
      color: #5e8f94;
      padding-bottom: 5px;
    }

    .col .inputBox{
      margin: 15px 0;
    }

    .col .inputBox label{
      margin-bottom: 10px;
      display: block;
      font-size: 14px;
      color: #333;
      text-transform: none;
    }

    .col .inputBox input,
    .col .inputBox select{
      width: 100%;
      border: 1px solid #ccc;
      padding: 10px 15px;
      font-size: 15px;
      border-radius: 6px;
    }

    .col .inputBox input:focus,
    .col .inputBox select:focus{
      border: 1px solid #000;
    }

    .col .flex{
      display: flex;
      gap: 15px;
    }

    .col .flex .inputBox{
      flex: 1 1;
      margin-top: 5px;
    }

    .col .inputBox img{
      height: 34px;
      margin-top: 5px;
      filter: drop-shadow(0 0 1px #000);
    }

    .container form .submit_btn{
      width: 100%;
      padding: 12px;
      font-size: 17px;
      background: #5e8f94;
      color: #fff;
      margin-top: 5px;
      cursor: pointer;
      letter-spacing: 1px;
      border-radius: 6px;
    }

    .container form .submit_btn:hover{
      background: #73B5BD;
    }

    input::-webkit-inner-spin-button,
    input::-webkit-outer-spin-button{
      display: none;
    }

    /* responsive */
    @media (max-width: 780px){
      .container form { width: 100%; }
    }
  `;

  return (
    <div style={{ background: "rgb(255,253,245)" }}>
      <style>{css}</style>

      <Navbar />

      <div class="w-[99%] mt-[12%] lg:mt-[5%] pt-[4%]  ">
        <div>
          <p
            class="h-[50%] w-[100%]"
            id="custom-alert"
            style={{ display: "None" }}
          >
            Loading...
          </p>
          <p class=" font-semibold text-xl flex flex-row">
            Delivery Information{" "}
          </p>

          <div className="container">
            <form id="form1" onSubmit={handleSubmitModal1}>
              <div className="row">
                {/* Billing */}
                <div className="col">
                  <h3 className="title">Billing Address</h3>

                  <div className="inputBox">
                    <label htmlFor="name">Full Name:</label>
                    <input
                      id="name"
                      type="text"
                      placeholder="Enter your full name"
                      name="firstname"
                      value={modal1Data.firstname}
                      onChange={handleModal1Change}
                      required
                    />
                  </div>

                  <div className="inputBox">
                    <label htmlFor="email">Street:</label>
                    <input
                      id="email"
                      type="text"
                      value={modal1Data.email}
                      name="email"
                      onChange={handleModal1Change}
                      placeholder="Enter dtreet address"
                      required
                    />
                  </div>

                  <div className="inputBox">
                    <label htmlFor="address">Address:</label>
                    <input
                      id="address"
                      type="text"
                      placeholder="Enter address"
                      name="address"
                      value={modal1Data.address}
                      onChange={handleModal1Change}
                      required
                    />
                  </div>

                  <div className="inputBox">
                    <label htmlFor="city">City:</label>
                    <input
                      id="city"
                      type="text"
                      name="city"
                      value={modal1Data.city}
                      onChange={handleModal1Change}
                      placeholder="Enter city"
                      required
                    />
                  </div>

                  <div className="flex">
                    <div className="inputBox">
                      <label htmlFor="state">State:</label>
                      <input
                        id="state"
                        type="text"
                        placeholder="Enter state"
                        required
                      />
                    </div>

                    <div className="inputBox">
                      <label htmlFor="zip">Pin Code:</label>
                      <input
                        id="zip"
                        type="text"
                        inputMode="numeric"
                        placeholder="123456"
                        name="pin"
                        value={modal1Data.pin}
                        onChange={handleModal1Change}
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* Payment */}
                <div className="col">
                  <h3 className="title">Payment</h3>

                  <div className="inputBox">
                    <label>Card Accepted:</label>
                    <img
                      src="https://i.ibb.co/X38b5PF/card-img.png"
                      alt="cards"
                    />
                  </div>

                  <div className="inputBox">
                    <label htmlFor="cardNum">Mobile:</label>
                    <input
                      id="cardNum"
                      type="number"
                      inputMode="numeric"
                      name="mobile"
                      value={modal1Data.mobile}
                      onChange={handleModal1Change}
                      placeholder=""
                      maxLength={19} // 16 digits + 3 spaces
                      required
                    />
                  </div>

                  <div>
                    {item ? (
                      <>
                        <h3>Order Details</h3>
                        <img src={item.image} alt={item.name} width="200" />
                        <p>
                          <b>ID:</b> {item.id}
                        </p>
                        <p>
                          <b>Details:</b> {item.name}
                        </p>
                        <p>
                          <b>Quantity:</b> {modal1Data.quantity}
                        </p>
                        <p>
                          <b>Price:</b> {item.price}
                        </p>
                      </>
                    ) : (
                      <p>No item selected</p>
                    )}
                  </div>
                </div>
              </div>

              <div
                className=""
                class="flex flex-row   ml-[5%] lg:ml-[7%]"
              ></div>
              <h3>Currently only Support Cash on Delivery</h3>
              <input class="w-[50%]" className="submit_btn" type="submit" />
            </form>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Request;
