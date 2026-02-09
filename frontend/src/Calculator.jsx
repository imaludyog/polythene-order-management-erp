import { useState, useContext } from "react";
import { AuthContext } from "./AuthProvider";
import api from "./services/api";

export default function Calculator({ setPage }) {
  const [currentStep, setCurrentStep] = useState(1); // 1: Calculate, 2: Delivery, 3: Review
  const [width, setWidth] = useState("");
  const [length, setLength] = useState("");
  const [thickness, setThickness] = useState("");
  const [bagQuantity, setBagQuantity] = useState(1000);
  const [usage, setUsage] = useState(null);
  const [totalWeight, setTotalWeight] = useState(null);
  const [loading, setLoading] = useState(false);
  
  // Delivery fields
  const [contactName, setContactName] = useState("");
  const [contactNumber, setContactNumber] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [deliveryNotes, setDeliveryNotes] = useState("");

  const { user } = useContext(AuthContext);

  const steps = [
    { number: 1, title: "Calculate Your Bags", description: "Enter bag specifications" },
    { number: 2, title: "Delivery Information", description: "Where should we deliver?" },
    { number: 3, title: "Review & Confirm", description: "Check your order details" }
  ];

  const handleCalc = () => {
    const w = parseFloat(width);
    const l = parseFloat(length);
    const t = parseFloat(thickness);
    const qty = parseInt(bagQuantity);

    if (Number.isFinite(w) && Number.isFinite(l) && Number.isFinite(t) && Number.isFinite(qty)) {
      const area = (w / 1000) * (l / 1000) * 2;
      const volume = area * (t / 1000000);
      const weightPerBagKg = volume * 920;
      const totalWeightKg = weightPerBagKg * qty;
      
      setUsage(weightPerBagKg.toFixed(6));
      setTotalWeight(totalWeightKg.toFixed(3));
    } else {
      setUsage("Invalid numbers");
      setTotalWeight(null);
    }
  };

  const validateStep1 = () => {
    if (!width || !length || !thickness || !bagQuantity) {
      alert("Please fill all bag specifications");
      return false;
    }
    if (usage === "Invalid numbers" || !totalWeight) {
      alert("Please calculate the weight first");
      return false;
    }
    return true;
  };

  const validateStep2 = () => {
    const requiredFields = [
      { value: contactName, field: "Contact Name" },
      { value: contactNumber, field: "Contact Number" },
      { value: deliveryAddress, field: "Delivery Address" },
      { value: city, field: "City" },
      { value: state, field: "State" },
      { value: postalCode, field: "Postal Code" }
    ];

    for (const { value, field } of requiredFields) {
      if (!value.trim()) {
        alert(`Please enter ${field}`);
        return false;
      }
    }
    return true;
  };

  const nextStep = () => {
    if (currentStep === 1 && !validateStep1()) return;
    if (currentStep === 2 && !validateStep2()) return;
    setCurrentStep(currentStep + 1);
  };

  const prevStep = () => {
    setCurrentStep(currentStep - 1);
  };

  const placeOrder = async () => {
    if (!user) {
      alert("Please login or register before placing an order.");
      setPage("login");
      return;
    }

    setLoading(true);

    try {
      const orderData = {
        specs: {
          width_mm: parseFloat(width),
          length_mm: parseFloat(length),
          thickness_um: parseFloat(thickness),
          bag_quantity: parseInt(bagQuantity),
          weight_per_bag_kg: parseFloat(usage),
          total_weight_kg: parseFloat(totalWeight)
        },
        items: [
          {
            material_id: 1,
            qty: parseFloat(totalWeight),
            unit_price: 0,
            note: `Polythene bags: ${width}mm x ${length}mm x ${thickness}µm (${bagQuantity} bags)`
          }
        ],
        contact_name: contactName.trim(),
        contact_number: contactNumber.trim(),
        delivery_address: deliveryAddress.trim(),
        city: city.trim(),
        state: state.trim(),
        postal_code: postalCode.trim(),
        delivery_notes: deliveryNotes.trim(),
        remarks: `Order from calculator: ${width}mm x ${length}mm x ${thickness}µm - ${bagQuantity} bags`
      };

      const response = await api.post('/orders', orderData);
      
      alert(`✅ Order created successfully!\nOrder Code: ${response.data.code}\nWe'll deliver to: ${contactName} in ${city}`);
      
      // Reset form
      setCurrentStep(1);
      setWidth("");
      setLength("");
      setThickness("");
      setBagQuantity(1000);
      setUsage(null);
      setTotalWeight(null);
      setContactName("");
      setContactNumber("");
      setDeliveryAddress("");
      setCity("");
      setState("");
      setPostalCode("");
      setDeliveryNotes("");
      
    } catch (error) {
      console.error('Order creation error:', error);
      const errorMessage = error.response?.data?.message || "Failed to create order";
      alert(`❌ Order failed: ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  // Quick preset examples
  const applyPreset = (preset) => {
    setWidth(preset.width);
    setLength(preset.length);
    setThickness(preset.thickness);
    setBagQuantity(preset.quantity || 1000);
  };

  const presets = [
    { name: "Small Bag", width: "300", length: "400", thickness: "50", quantity: 1000 },
    { name: "Medium Bag", width: "400", length: "600", thickness: "60", quantity: 500 },
    { name: "Large Bag", width: "500", length: "800", thickness: "80", quantity: 200 },
    { name: "Garbage Bag", width: "600", length: "900", thickness: "100", quantity: 100 }
  ];

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-md">
      {/* Progress Steps */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          {steps.map((step, index) => (
            <div key={step.number} className="flex items-center">
              <div className={`flex flex-col items-center ${index < steps.length - 1 ? 'flex-1' : ''}`}>
                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold ${
                  currentStep >= step.number 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-gray-200 text-gray-500'
                }`}>
                  {step.number}
                </div>
                <div className="mt-2 text-xs text-center max-w-24">
                  <div className={`font-medium ${
                    currentStep >= step.number ? 'text-blue-600' : 'text-gray-500'
                  }`}>
                    {step.title}
                  </div>
                </div>
              </div>
              {index < steps.length - 1 && (
                <div className={`flex-1 h-1 mx-4 ${
                  currentStep > step.number ? 'bg-blue-600' : 'bg-gray-200'
                }`} />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Step 1: Calculate Bags */}
      {currentStep === 1 && (
        <div className="space-y-6">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-gray-800">Calculate Your Polythene Bags</h2>
            <p className="text-gray-600 mt-2">Enter your bag specifications to get an instant weight calculation</p>
          </div>

          {/* Quick Presets */}
          <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
            <h3 className="text-sm font-medium text-blue-800 mb-2">Quick Presets:</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              {presets.map((preset, index) => (
                <button
                  key={index}
                  onClick={() => applyPreset(preset)}
                  className="bg-white text-blue-700 py-2 px-3 rounded text-sm border border-blue-200 hover:bg-blue-50 transition"
                >
                  {preset.name}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Input Fields */}
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Width (mm) *
                </label>
                <input
                  type="number"
                  step="0.1"
                  placeholder="e.g., 300"
                  value={width}
                  onChange={(e) => setWidth(e.target.value)}
                  className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Length (mm) *
                </label>
                <input
                  type="number"
                  step="0.1"
                  placeholder="e.g., 400"
                  value={length}
                  onChange={(e) => setLength(e.target.value)}
                  className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Thickness (micron) *
                </label>
                <input
                  type="number"
                  step="1"
                  placeholder="e.g., 50"
                  value={thickness}
                  onChange={(e) => setThickness(e.target.value)}
                  className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Number of Bags *
                </label>
                <input
                  type="number"
                  min="1"
                  step="1"
                  placeholder="e.g., 1000"
                  value={bagQuantity}
                  onChange={(e) => setBagQuantity(e.target.value)}
                  className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
              
              <button 
                onClick={handleCalc}
                disabled={!width || !length || !thickness || !bagQuantity}
                className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition font-medium disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                Calculate Weight
              </button>
            </div>

            {/* Results Section */}
            <div>
              {usage !== null && usage !== "Invalid numbers" && totalWeight ? (
                <div className="p-6 bg-green-50 border border-green-200 rounded-lg h-full">
                  <h3 className="font-semibold text-green-800 mb-4 text-lg">Calculation Results ✅</h3>
                  
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-green-700">Weight per bag:</span>
                      <span className="font-mono font-semibold">{(usage * 1000).toFixed(2)} g</span>
                    </div>
                    
                    <div className="flex justify-between items-center">
                      <span className="text-green-700">Weight per bag:</span>
                      <span className="font-mono font-semibold">{usage} kg</span>
                    </div>
                    
                    <div className="border-t border-green-200 pt-2">
                      <div className="flex justify-between items-center">
                        <span className="text-green-800 font-semibold">Total for {bagQuantity} bags:</span>
                        <span className="font-mono font-bold text-green-800 text-lg">{totalWeight} kg</span>
                      </div>
                    </div>
                    
                    <div className="mt-4 pt-3 border-t border-green-200">
                      <button 
                        onClick={nextStep}
                        className="w-full bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 transition font-medium"
                      >
                        Continue to Delivery Information →
                      </button>
                    </div>
                  </div>
                </div>
              ) : usage === "Invalid numbers" ? (
                <div className="p-4 bg-red-50 border border-red-200 rounded-lg h-full flex items-center justify-center">
                  <p className="text-red-700 text-center">Please enter valid numbers for all fields</p>
                </div>
              ) : (
                <div className="p-6 bg-gray-50 border border-gray-200 rounded-lg h-full flex items-center justify-center">
                  <p className="text-gray-500 text-center">
                    Enter dimensions and quantity, then click "Calculate Weight" to see results
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Step 2: Delivery Information */}
      {currentStep === 2 && (
        <div className="space-y-6">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-gray-800">Delivery Information</h2>
            <p className="text-gray-600 mt-2">Where should we deliver your polythene bags?</p>
          </div>

          <div className="bg-blue-50 p-4 rounded-lg border border-blue-200 mb-6">
            <div className="flex items-start space-x-3">
              <span className="text-blue-600 text-lg">📦</span>
              <div>
                <h3 className="font-semibold text-blue-800">Your Order Summary</h3>
                <p className="text-blue-700 text-sm mt-1">
                  {width}mm × {length}mm × {thickness}µm • {bagQuantity} bags • {totalWeight} kg
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Contact Name *
                </label>
                <input
                  type="text"
                  placeholder="e.g., John Doe"
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Contact Number *
                </label>
                <input
                  type="tel"
                  placeholder="e.g., +94 77 123 4567"
                  value={contactNumber}
                  onChange={(e) => setContactNumber(e.target.value)}
                  className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  City *
                </label>
                <input
                  type="text"
                  placeholder="e.g., Colombo"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  State *
                </label>
                <input
                  type="text"
                  placeholder="e.g., Western Province"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Delivery Address *
                </label>
                <textarea
                  placeholder="Full delivery address including street, building, landmark, etc."
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  rows="4"
                  className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Postal Code *
                </label>
                <input
                  type="text"
                  placeholder="e.g., 10100"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Delivery Notes (Optional)
                </label>
                <textarea
                  placeholder="Any special delivery instructions, gate codes, preferred delivery times, etc."
                  value={deliveryNotes}
                  onChange={(e) => setDeliveryNotes(e.target.value)}
                  rows="3"
                  className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>

          <div className="flex space-x-4 pt-4">
            <button
              onClick={prevStep}
              className="flex-1 bg-gray-500 text-white py-3 rounded-lg hover:bg-gray-600 transition font-medium"
            >
              ← Back to Calculation
            </button>
            <button
              onClick={nextStep}
              className="flex-1 bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition font-medium"
            >
              Review Order →
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Review & Confirm */}
      {currentStep === 3 && (
        <div className="space-y-6">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-gray-800">Review Your Order</h2>
            <p className="text-gray-600 mt-2">Please confirm everything looks correct before placing your order</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Order Summary */}
            <div className="bg-green-50 p-6 rounded-lg border border-green-200">
              <h3 className="font-semibold text-green-800 mb-4 text-lg flex items-center">
                <span className="mr-2">📦</span>
                Order Details
              </h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-green-700">Bag Size:</span>
                  <span className="font-semibold">{width}mm × {length}mm</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-green-700">Thickness:</span>
                  <span className="font-semibold">{thickness}µm</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-green-700">Quantity:</span>
                  <span className="font-semibold">{bagQuantity} bags</span>
                </div>
                <div className="flex justify-between border-t border-green-200 pt-2">
                  <span className="text-green-800 font-semibold">Total Weight:</span>
                  <span className="font-semibold text-green-800">{totalWeight} kg</span>
                </div>
              </div>
            </div>

            {/* Delivery Summary */}
            <div className="bg-blue-50 p-6 rounded-lg border border-blue-200">
              <h3 className="font-semibold text-blue-800 mb-4 text-lg flex items-center">
                <span className="mr-2">🚚</span>
                Delivery Information
              </h3>
              <div className="space-y-2 text-sm">
                <div><span className="text-blue-700">Contact:</span> <span className="font-semibold">{contactName}</span></div>
                <div><span className="text-blue-700">Phone:</span> <span className="font-semibold">{contactNumber}</span></div>
                <div><span className="text-blue-700">Address:</span> <span className="font-semibold">{deliveryAddress}</span></div>
                <div><span className="text-blue-700">Location:</span> <span className="font-semibold">{city}, {state} {postalCode}</span></div>
                {deliveryNotes && (
                  <div><span className="text-blue-700">Notes:</span> <span className="font-semibold">{deliveryNotes}</span></div>
                )}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-4 pt-6">
            <button
              onClick={prevStep}
              className="flex-1 bg-gray-500 text-white py-3 rounded-lg hover:bg-gray-600 transition font-medium"
            >
              ← Edit Delivery Info
            </button>
            <button
              onClick={placeOrder}
              disabled={loading}
              className="flex-1 bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 transition font-medium disabled:bg-gray-400"
            >
              {loading ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Placing Order...
                </span>
              ) : (
                `Place Order for ${bagQuantity} Bags`
              )}
            </button>
          </div>

          {user && (
            <p className="text-center text-sm text-gray-600 mt-4">
              Order will be placed as: <span className="font-semibold">{user.name}</span>
            </p>
          )}
        </div>
      )}
    </div>
  );
}