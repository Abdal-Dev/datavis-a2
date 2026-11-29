window.onload = () => {

  // Chart size and margins
  const chartWidth = 900;
  const chartHeight = 550;
  const margin = { top: 20, right: 120, bottom: 50, left: 60 };

  // Create the SVG for the chart
  const svg = d3.select("#chart")
    .append("svg")
    .attr("width", chartWidth)
    .attr("height", chartHeight);

  // Load the data
  d3.csv("cars.csv").then(allCars => {

    // Remove junk and missing data
    const cars = allCars.filter(car => {
      car.horsepower = Number(car["Horsepower(HP)"]);
      car.cityMpg = Number(car["City Miles Per Gallon"]);
      car.highwayMpg = Number(car["Highway Miles Per Gallon"]);
      return car.horsepower > 0 && car.cityMpg > 0 && car.cityMpg < 100 && car.highwayMpg > 0;
    });

    // X scale for horsepower
    const maxHorsepower = d3.max(cars, car => car.horsepower);
    const xScale = d3.scaleLinear()
      .domain([0, maxHorsepower])
      .range([margin.left, chartWidth - margin.right])
      .nice();

    // Y scale for MPG
    const maxMpg = d3.max(cars, car => car.cityMpg);
    const yScale = d3.scaleLinear()
      .domain([0, maxMpg])
      .range([chartHeight - margin.bottom, margin.top])
      .nice();

    // Color and shape for each car type
    const carTypes = ["Sedan", "SUV", "Sports Car", "Wagon", "Minivan"];
    const typeColor = d3.scaleOrdinal()
      .domain(carTypes)
      .range(d3.schemeCategory10);
    const typeShape = d3.scaleOrdinal()
      .domain(carTypes)
      .range(d3.symbols);

    // Draw the shape for a car type
    function drawShape(carType, size) {
      return d3.symbol().type(typeShape(carType)).size(size)();
    }

    // X axis
    svg.append("g")
      .attr("transform", "translate(0," + (chartHeight - margin.bottom) + ")")
      .call(d3.axisBottom(xScale));

    // Y axis
    svg.append("g")
      .attr("transform", "translate(" + margin.left + ",0)")
      .call(d3.axisLeft(yScale));

    // X axis label
    svg.append("text")
      .attr("x", (margin.left + chartWidth - margin.right) / 2)
      .attr("y", chartHeight - 10)
      .attr("text-anchor", "middle")
      .text("Horsepower");

    // Y axis label (rotated)
    svg.append("text")
      .attr("transform", "rotate(-90)")
      .attr("x", -(chartHeight - margin.bottom + margin.top) / 2)
      .attr("y", 18)
      .attr("text-anchor", "middle")
      .text("City Miles per Gallon");

    // Draw a point for each car
    const points = svg.append("g")
      .selectAll("path")
      .data(cars)
      .enter()
      .append("path")
      .attr("class", "point")
      .attr("transform", car => "translate(" + xScale(car.horsepower) + "," + yScale(car.cityMpg) + ")")
      .attr("d", car => drawShape(car.Type, 100))
      .attr("fill", "none")
      .attr("stroke", car => typeColor(car.Type));

    // Highlight the clicked point and show its details
    points.on("click", function (clickedCar) {
      points.classed("selected", false);
      d3.select(this).classed("selected", true).raise();
      showCarDetails(clickedCar);
    });

    // Legend
    const legend = svg.append("g")
      .attr("transform", "translate(" + (chartWidth - margin.right + 20) + "," + margin.top + ")");

    legend.append("text")
      .attr("font-weight", "bold")
      .text("Type");

    // One row per car type
    carTypes.forEach((carType, index) => {
      const legendRow = legend.append("g")
        .attr("transform", "translate(0," + (20 + index * 20) + ")");

      legendRow.append("path")
        .attr("d", drawShape(carType, 60))
        .attr("fill", "none")
        .attr("stroke", typeColor(carType));

      legendRow.append("text")
        .attr("x", 12)
        .attr("y", 4)
        .text(carType);
    });
  });

  // Show the selected car in the table
  function showCarDetails(car) {
    const attributes = [
      "Name",
      "Type",
      "Retail Price",
      "Horsepower(HP)",
      "City Miles Per Gallon",
      "Engine Size (l)"
    ];``

    const table = d3.select("#details");
    table.html("");

    attributes.forEach(attribute => {
      const tableRow = table.append("tr");
      tableRow.append("th").text(attribute);
      tableRow.append("td").text(car[attribute]);
    });
  }
};
