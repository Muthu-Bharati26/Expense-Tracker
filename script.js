let balance=document.getElementById("balance");
let income=document.getElementById("income");
let expense=document.getElementById("expense");
let desc=document.getElementById("desc");
let amount=document.getElementById("amount");
let type=document.getElementById("type");
let addbtn=document.getElementById("addBtn");
let container=document.getElementById("container");
let list=document.getElementById("list");
let incomes=0;
let expenses=0;
let balances=0;
let mychart = null;
let transactions=JSON.parse(localStorage.getItem("transactions")) || [];
transactions.forEach(val => {
    adddom(val)
    });
updateChart();


let editid=null;

let darktoggle=document.getElementById("darktoggle");
darktoggle.addEventListener("click", (event) => {
    document.body.classList.toggle("dark");

});
let resetbtn=document.getElementById("resetbtn");
resetbtn.addEventListener("click",()=>{
    transactions=[];
    localStorage.removeItem("transactions");
    incomes = 0;
    expenses = 0;

    income.innerText = 0;
    expense.innerText = 0;
    balance.innerText = 0;

    list.innerHTML = "";

    updateChart();
})

addbtn.addEventListener("click",()=>{
    
    
    if(editid!==null){
        edittext();
    }
    else{
        save();
    }
})
function save(){
    if(desc.value.trim() === "" || amount.value.trim()== ""){
        alert("please Enter the fields")
        return;
    }
    let  transaction={
        id:Date.now(),
        desc:desc.value,
        amount:Number(amount.value),
        type:type.value,
        date: new Date().toISOString().slice(0, 7)
    }
    desc.value="";
    amount.value="";
    type.value="";
    transactions.push(transaction);
    adddom(transaction);
    localStorage.setItem("transactions", JSON.stringify(transactions));
    updateChart();

    
    
}
//add
function adddom(transaction){
    let li=document.createElement("li");
    li.setAttribute("transactionid",transaction.id);
    li.classList.add((transaction.type==="income")?"income-item":"expense-item");
    li.innerHTML=`
                <h4>desc:${transaction.desc},amount:${transaction.amount}</h4>
                <button class="edit">Edit</button>
                <button class="del" >Delete</button>          
    `
    list.appendChild(li);
    if(transaction.type==="income"){
        income.innerText=Number(incomes+transaction.amount);
        incomes=Number(incomes+transaction.amount);
    }
    else{
        expense.innerText=Number(expenses+transaction.amount);
        expenses=Number(expenses+transaction.amount);
    }
    balance.innerText=Number(incomes-expenses);
}
let edit=document.querySelector(".edit");
let del=document.querySelector(".del")
//delete
list.addEventListener("click",(event)=>{
    if(event.target.classList.contains("del")){
        let li=event.target.parentElement
        let id=li.getAttribute("transactionid");
        
        transactions=transactions.filter(transaction =>
            transaction.id!=id);

        
        incomes = 0;
        expenses = 0;

        transactions.forEach(t => {
            if (t.type === "income") {
                incomes += Number(t.amount);
            } else {
                expenses += Number(t.amount);
            }
        });

        income.innerText = Number(incomes);
        expense.innerText = Number(expenses);
        balance.innerText =Number(incomes - expenses);
        updateChart();

        localStorage.setItem("transactions", JSON.stringify(transactions));
        li.remove();
    
    }
})

//edit
let lii;
list.addEventListener("click",(event)=>{
    if(event.target.classList.contains("edit")){
        lii=event.target.parentElement;
        let id=lii.getAttribute("transactionid");
        editid=Number(id);
        transactions.forEach(val=>{
            if(val.id==id){
                desc.value=val.desc;
                amount.value=val.amount;
                type.value=val.type;
            }
        })
        

    }
})

function edittext(){
    let h4 = lii.querySelector("h4");
    h4.innerText = `desc:${desc.value},amount:${amount.value}`;
    transactions.map(val=>{
        if(val.id==editid){
            val.desc=desc.value;
            val.amount=amount.value;
            val.type=type.value;
        }
    })
    incomes = 0;
    expenses = 0;

    transactions.forEach(t => {
        if (t.type === "income") {
            incomes += Number(t.amount);
        } else {
            expenses += Number(t.amount);
        }
    });

    income.innerText = Number(incomes);
    expense.innerText = Number(expenses);
    balance.innerText =Number(incomes - expenses);
    
    updateChart();

    localStorage.setItem("transactions",JSON.stringify(transactions));
    desc.value="";
    amount.value="";
    type.value="";
    editid=null;

}
//chart

function updateChart() {

    if (mychart) {
        mychart.destroy();
    }

    let ctx = document.getElementById("chart").getContext("2d");

    let dataValues;
    let bgColors;
    let labels;

    if (incomes === 0 && expenses === 0) {
        dataValues = [1];                 
        bgColors = ["#ccc"];           
        labels = ["No Data"];
    } else {
        dataValues = [incomes, expenses];
        bgColors = ["green", "red"];
        labels = ["Income", "Expense"];
    }

    mychart = new Chart(ctx, {
        type: "pie",
        data: {
            labels: labels,
            datasets: [{
                data: dataValues,
                backgroundColor: bgColors
            }]
        }
    });
}

let exports=document.getElementById("exportbtn");
//export as csv file

exports.addEventListener("click",(event)=>{
    let csv="Description,Amount,Type,Date\n";
    transactions.forEach(t=>{
        csv+=`${t.desc},${t.amount},${t.type},${t.date}\n`
    })
    let blob=new Blob([csv],{ type: "text/csv" });
    let url= URL.createObjectURL(blob);
    let a=document.createElement("a");
    a.href=url;
    a.download="transactions.csv"
    a.click();
})




let filtertype=document.getElementById("filtertype");
let monthfilter=document.getElementById("monthfilter");


filtertype.addEventListener("change", applyFilter);
monthfilter.addEventListener("change", applyFilter);
function applyFilter(){
    list.innerHTML = "";

    let filtered = transactions.filter(item => {

        let matchType =
            filtertype.value === "all" || item.type === filtertype.value;

        let matchMonth =
            !monthfilter.value || item.date.startsWith(monthfilter.value);

        return matchType && matchMonth;
    });
    filtered.forEach(val => {
        adddom(val);
    });
    incomes = 0;
    expenses = 0;
    filtered.forEach(t => {
        if (t.type === "income") {
            incomes += Number(t.amount);
        } else {
            expenses += Number(t.amount);
        }
    });

    income.innerText = Number(incomes);
    expense.innerText = Number(expenses);
    balance.innerText =Number(incomes - expenses);
    updateChart()

}





